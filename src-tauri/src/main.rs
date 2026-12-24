#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use windows::{
    Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as Sessions,
        GlobalSystemMediaTransportControlsSessionMediaProperties as Properties,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    },
    Storage::Streams::DataReader,
    Win32::System::WinRT::{RoInitialize, RoUninitialize, RO_INIT_MULTITHREADED},
};

#[derive(Serialize)]
struct Media {
    app: String, title: String, artist: String, album: String, genre: String,
    playing: bool, position: f64, duration: f64, cover: Option<String>,
}
struct Apartment;
impl Drop for Apartment {
    fn drop(&mut self) { unsafe { RoUninitialize() } }
}
fn artwork(m: &Properties) -> Option<String> {
    let stream = m.Thumbnail().ok()?.OpenReadAsync().ok()?.get().ok()?;
    let n = stream.Size().ok()?;
    if !(8..=8*1024*1024).contains(&n) { return None }
    let input = stream.GetInputStreamAt(0).ok()?;
    let reader = DataReader::CreateDataReader(&input).ok()?;
    if reader.LoadAsync(n as u32).ok()?.get().ok()? as u64 != n { return None }
    let mut buf = vec![0; n as usize];
    reader.ReadBytes(&mut buf).ok()?;
    let mime = if buf.starts_with(&[255,216,255]) {"jpeg"}
        else if buf.starts_with(b"\x89PNG") {"png"}
        else if buf.starts_with(b"RIFF") && buf.get(8..12)==Some(b"WEBP".as_slice()) {"webp"}
        else if buf.starts_with(b"BM") {"bmp"}
        else if buf.starts_with(b"GIF8") {"gif"} else {return None};
    Some(format!("data:image/{mime};base64,{}",STANDARD.encode(buf)))
}
fn snapshot(want_cover: bool) -> windows::core::Result<Option<Media>> {
    unsafe { RoInitialize(RO_INIT_MULTITHREADED)?; }
    let _apartment = Apartment;
    let manager = Sessions::RequestAsync()?.get()?;
    let session = match manager.GetCurrentSession() {
        Ok(s) => s,
        Err(e) if e.code().0 == 0 => return Ok(None),
        Err(e) => return Err(e),
    };
    let app = session.SourceAppUserModelId()?.to_string();
    let m = session.TryGetMediaPropertiesAsync()?.get()?;
    let title = m.Title()?.to_string();
    if title.trim().is_empty() {return Ok(None)}
    let artist = m.Artist()?.to_string();
    let album = m.AlbumTitle()?.to_string();
    let genre = m.Genres().and_then(|v|v.GetAt(0)).map(|x|x.to_string()).unwrap_or_default();
    let playing = session.GetPlaybackInfo()?.PlaybackStatus()? == Status::Playing;
    let tl = session.GetTimelineProperties()?;
    let duration = (tl.EndTime()?.Duration as f64 / 1e7).max(0.);
    let mut position = (tl.Position()?.Duration as f64 / 1e7).max(0.);
    if playing && duration > 0. {
        let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_secs_f64();
        let age = now + 11644473600. - tl.LastUpdatedTime()?.UniversalTime as f64 / 1e7;
        if age>=0. && age+position<=duration+1. {position+=age;}
    }
    if duration>0. {position=position.min(duration)}
    let cover=if want_cover {artwork(&m)} else {None};
    Ok(Some(Media{app,title,artist,album,genre,playing,position,duration,cover}))
}
#[tauri::command]
async fn current_media(want_cover: bool) -> Result<Option<Media>,String> {
    tauri::async_runtime::spawn_blocking(move || snapshot(want_cover).map_err(|e| e.to_string()))
        .await.map_err(|e|e.to_string())?
}
#[tauri::command]
fn pin(window: tauri::WebviewWindow, enabled: bool) -> Result<(),String> {
    window.set_always_on_top(enabled).map_err(|e|e.to_string())
}
#[tauri::command]
fn mini(window: tauri::WebviewWindow, enabled: bool) -> Result<(),String> {
    let (w,h)=if enabled {(490.0,310.0)} else {(1130.0,780.0)};
    window.set_size(tauri::LogicalSize::new(w,h)).map_err(|e|e.to_string())
}
#[tauri::command]
fn immersive(window: tauri::WebviewWindow, enabled:bool)->Result<(),String>{
    window.set_fullscreen(enabled).map_err(|e|e.to_string())
}
#[tauri::command]
fn screens(window:tauri::WebviewWindow)->Result<Vec<String>,String>{
    Ok(window.available_monitors().map_err(|e|e.to_string())?.iter().enumerate().map(|(i,m)|format!("{} · {}×{}",i+1,m.size().width,m.size().height)).collect())
}
#[tauri::command]
fn move_screen(window:tauri::WebviewWindow,index:usize)->Result<(),String>{
    let list=window.available_monitors().map_err(|e|e.to_string())?;
    let m=list.get(index).ok_or("Monitor tidak tersedia")?;
    let fs=window.is_fullscreen().map_err(|e|e.to_string())?;
    if fs {window.set_fullscreen(false).map_err(|e|e.to_string())?;}
    window.set_position(*m.position()).map_err(|e|e.to_string())?;
    if fs {window.set_fullscreen(true).map_err(|e|e.to_string())?;}
    Ok(())
}
fn main(){
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![current_media,pin,mini,immersive,screens,move_screen])
        .run(tauri::generate_context!()).expect("SELA gagal dimulai");
}
