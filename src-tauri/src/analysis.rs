// Windows WASAPI loopback only. Read the default render endpoint, never the microphone.
// The callback keeps a bounded in-memory window. No file, network or playback I/O.
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use serde::Serialize;
use std::sync::{Arc, Mutex, atomic::{AtomicBool, Ordering}};
use std::time::{Duration, Instant};
use std::collections::VecDeque;

const N: usize = 8192;
#[derive(Serialize, Clone, Default)]
pub struct Levels {
    rate: u32, fft: Vec<u8>, wave: Vec<f32>, rms: f32, bass: f32, pulse: f32,
}
type Ring = Arc<Mutex<(VecDeque<f32>, Instant)>>;
struct Worker {
    stop: Arc<AtomicBool>,
    heartbeat: Arc<Mutex<Instant>>,
    latest: Arc<Mutex<Result<Option<Levels>, String>>>,
}
static WORKER: Mutex<Option<Worker>> = Mutex::new(None);

fn analyse(data:&[f32], rate:u32) -> Levels {
    let mut re=vec![0.0f32;N];
    let mut im=vec![0.0f32;N];
    let mut sq=0.;
    for (i,&v) in data.iter().enumerate() {
        let hann=0.5-0.5*(std::f32::consts::TAU*i as f32/N as f32).cos();
        re[i.reverse_bits() >> (usize::BITS-N.trailing_zeros())]=v*hann;
        if i>=N-2048 {sq+=v*v}
    }
    let mut stride=1;
    while stride<N {
        let angle=-std::f32::consts::PI/stride as f32;
        let (wi,wr)=angle.sin_cos();
        for block in (0..N).step_by(stride*2) {
            let (mut a,mut b)=(1.,0.);
            for j in block..block+stride {
                let k=j+stride;
                let r=a*re[k]-b*im[k];
                let i=b*re[k]+a*im[k];
                re[k]=re[j]-r; im[k]=im[j]-i;
                re[j]+=r; im[j]+=i;
                (a,b)=(a*wr-b*wi,a*wi+b*wr);
            }
        }
        stride*=2;
    }
    let mut bass=0.0f32;
    let mut fft=vec![0u8;N/2];
    for i in 1..N/2 {
        let hz=i as f32*rate as f32/N as f32;
        let mag=re[i].hypot(im[i])*4./N as f32;
        if (35.0..=180.0).contains(&hz) {bass+=mag*mag;}
        let db=20.*mag.max(0.00001).log10();
        fft[i]=((db+78.)*(255./72.)).clamp(0.,255.) as u8;
    }
    let wave=data[N-1024..].chunks_exact(4).map(|v|v.iter().sum::<f32>()*0.25).collect();
    Levels{rate,fft,wave,rms:(sq/2048.).sqrt(),bass:(bass.sqrt()*3.).min(1.),pulse:0.}
}
fn stream<T:cpal::SizedSample + Copy + 'static>(d:&cpal::Device, cfg:&cpal::StreamConfig, ring:Ring,
    failed:Arc<AtomicBool>, value:fn(T)->f32) -> Result<cpal::Stream,String>{
    let ch=usize::from(cfg.channels).max(1);
    d.build_input_stream(cfg,move |bytes:&[T],_|{
        if let Ok(mut q)=ring.try_lock(){
            for frame in bytes.chunks_exact(ch) {
                let v=frame.iter().copied().map(value).sum::<f32>()/ch as f32;
                if q.0.len()==N {q.0.pop_front();}
                q.0.push_back(if v.is_finite(){v.clamp(-1.,1.)}else{0.});
            }
            q.1=Instant::now();
        }
    },move |_|failed.store(true,Ordering::Relaxed),None).map_err(|_|"output unavailable".to_string())
}
fn capture(w:&Worker) -> Result<(),String> {
    let device=cpal::default_host().default_output_device().ok_or("no output")?;
    let spec=device.default_output_config().map_err(|_|"no mix format")?;
    let cfg=spec.config();
    let q=Arc::new(Mutex::new((VecDeque::with_capacity(N),Instant::now())));
    let err=Arc::new(AtomicBool::new(false));
    let audio=match spec.sample_format(){
        cpal::SampleFormat::F32=>stream::<f32>(&device,&cfg,q.clone(),err.clone(),|v|v),
        cpal::SampleFormat::I16=>stream::<i16>(&device,&cfg,q.clone(),err.clone(),|v|v as f32/32768.),
        cpal::SampleFormat::I32=>stream::<i32>(&device,&cfg,q.clone(),err.clone(),|v|v as f32/2147483648.),
        _=>return Err("unsupported output format".into())
    }?;
    audio.play().map_err(|_|"output unavailable")?;
    let mut average=0.0;
    let mut last=None::<Instant>;
    while !w.stop.load(Ordering::Relaxed) && w.heartbeat.lock().unwrap().elapsed()<Duration::from_millis(1750){
        std::thread::sleep(Duration::from_millis(28));
        if err.load(Ordering::Relaxed) {return Err("output disconnected".into())}
        let data={
            let buf=q.lock().unwrap();
            if buf.1.elapsed()>Duration::from_millis(190)||buf.0.len()!=N {None}
            else {Some(buf.0.iter().copied().collect::<Vec<_>>())}
        };
        let levels=data.map(|samples|{
            let mut a=analyse(&samples,cfg.sample_rate.0);
            let drive=a.bass*0.7+a.rms;
            if drive>average*1.35 && drive>0.065 && a.rms>0.004 && last.map_or(true,|t|t.elapsed().as_millis()>205){
                last=Some(Instant::now());
            }
            average=average*0.89+drive*0.11;
            a.pulse=last.map_or(0.,|t|(1.-t.elapsed().as_secs_f32()*4.2).max(0.));
            a
        });
        *w.latest.lock().unwrap()=Ok(levels);
    }
    Ok(())
}
#[tauri::command]
pub fn visual_audio(window:tauri::WebviewWindow, enabled:bool)->Result<Option<Levels>,String>{
    if window.label()!="main" {return Err("main only".into())}
    let mut slot=WORKER.lock().map_err(|_|"busy")?;
    if !enabled {
        if let Some(w)=slot.take(){w.stop.store(true,Ordering::Relaxed)}
        return Ok(None)
    }
    if slot.as_ref().map_or(false,|w|w.stop.load(Ordering::Relaxed)){
        let old=slot.take().unwrap();
        let result=old.latest.lock().unwrap().clone();
        if result.is_err(){return result}
    }
    if slot.is_none() {
        let w=Worker{stop:Arc::new(AtomicBool::new(false)),heartbeat:Arc::new(Mutex::new(Instant::now())),latest:Arc::new(Mutex::new(Ok(None)))};
        let worker=Worker{stop:w.stop.clone(),heartbeat:w.heartbeat.clone(),latest:w.latest.clone()};
        std::thread::spawn(move||{
            let result=capture(&worker);
            *worker.latest.lock().unwrap()=result.map(|_|None);
            worker.stop.store(true,Ordering::Relaxed);
        });
        *slot=Some(w);
    }
    let w=slot.as_ref().unwrap();
    *w.heartbeat.lock().unwrap()=Instant::now();
    let result=w.latest.lock().unwrap().clone();
    result
}
#[cfg(test)]
mod tests{
    use super::*;
    #[test]
    fn tones_and_silence(){
        let tone=|hz:f32|analyse(&(0..N).map(|i|0.2*(std::f32::consts::TAU*hz*i as f32/48000.).sin()).collect::<Vec<_>>(),48000);
        for hz in [82.,1000.,5400.]{
            let frame=tone(hz);
            let bin=frame.fft.iter().enumerate().max_by_key(|(_,v)|**v).unwrap().0;
            assert!((bin as f32*48000./N as f32-hz).abs()<7.);
            assert_eq!(frame.bass>0.15,hz<180.);
            assert!(frame.wave.iter().any(|n|n.abs()>0.01));
        }
        assert!(tone(0.).fft.iter().all(|v|*v==0));
    }
}
