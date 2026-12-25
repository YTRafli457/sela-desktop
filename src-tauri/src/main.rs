#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use tauri::Manager;
use windows::Media::{Control::GlobalSystemMediaTransportControlsSession as Session, MediaPlaybackAutoRepeatMode as Repeat};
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
    controls: Controls, playing: bool, position: f64, duration: f64, cover: Option<String>,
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
#[derive(Serialize, Default)]
struct Controls {
    play: bool, pause: bool, toggle: bool, next: bool, previous: bool, seek: bool,
    shuffle: Option<bool>, repeat: Option<i32>,
}
fn capabilities(session: &Session) -> windows::core::Result<Controls> {
    let info = session.GetPlaybackInfo()?;
    let c = info.Controls()?;
    Ok(Controls {
        play: c.IsPlayEnabled().unwrap_or(false),
        pause: c.IsPauseEnabled().unwrap_or(false),
        toggle: c.IsPlayPauseToggleEnabled().unwrap_or(false),
        next: c.IsNextEnabled().unwrap_or(false),
        previous: c.IsPreviousEnabled().unwrap_or(false),
        seek: c.IsPlaybackPositionEnabled().unwrap_or(false),
        shuffle: if c.IsShuffleEnabled().unwrap_or(false) {
            info.IsShuffleActive().and_then(|v|v.Value()).ok()
        } else { None },
        repeat: if c.IsRepeatEnabled().unwrap_or(false) {
            info.AutoRepeatMode().and_then(|v|v.Value()).ok().map(|r|r.0)
        } else { None },
    })
}
fn sessions() -> windows::core::Result<(Apartment, Sessions)> {
    unsafe { RoInitialize(RO_INIT_MULTITHREADED)?; }
    let guard = Apartment;
    Ok((guard, Sessions::RequestAsync()?.get()?))
}
fn select(manager: &Sessions, source: &str) -> windows::core::Result<Option<Session>> {
    let current = manager.GetCurrentSession().ok();
    if let Some(ref s) = current {
        if source.is_empty() && s.GetPlaybackInfo()?.PlaybackStatus()? == Status::Playing {
            return Ok(current)
        }
        if !source.is_empty() && s.SourceAppUserModelId()?.to_string() == source {
            return Ok(current)
        }
    }
    let list = manager.GetSessions()?;
    for i in 0..list.Size()? {
        let Ok(s) = list.GetAt(i) else {continue};
        if !source.is_empty() {
            if s.SourceAppUserModelId()?.to_string() == source {return Ok(Some(s))}
        } else if s.GetPlaybackInfo().and_then(|p|p.PlaybackStatus()).ok() == Some(Status::Playing) {
            return Ok(Some(s))
        }
    }
    Ok(if source.is_empty() {current} else {None})
}
fn snapshot(want_cover: bool, source: &str) -> windows::core::Result<Option<Media>> {
    let (_guard, manager) = sessions()?;
    let Some(session) = select(&manager,source)? else {return Ok(None)};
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
    let controls = capabilities(&session).unwrap_or_default();
    Ok(Some(Media{controls,app,title,artist,album,genre,playing,position,duration,cover}))
}
#[tauri::command]
async fn current_media(want_cover: bool, source: Option<String>) -> Result<Option<Media>,String> {
    tauri::async_runtime::spawn_blocking(move || snapshot(want_cover,source.as_deref().unwrap_or("")).map_err(|e| e.to_string()))
        .await.map_err(|e|e.to_string())?
}
fn list_sources() -> windows::core::Result<Vec<String>> {
    let (_guard, manager) = sessions()?;
    let list = manager.GetSessions()?;
    let mut result = Vec::new();
    for i in 0..list.Size()? {
        if let Ok(name) = list.GetAt(i).and_then(|s|s.SourceAppUserModelId()) {
            let id = name.to_string();
            if !id.is_empty() && !result.contains(&id) { result.push(id); }
        }
    }
    Ok(result)
}
#[tauri::command]
async fn media_sources() -> Result<Vec<String>,String> {
    tauri::async_runtime::spawn_blocking(|| list_sources().map_err(|e|e.to_string()))
        .await.map_err(|e|e.to_string())?
}
fn transport(source:&str, title:&str, action:&str, value:f64) -> windows::core::Result<bool> {
    let (_guard, manager) = sessions()?;
    let Some(s) = select(&manager,source)? else {return Ok(false)};
    // Never send an old button press to the newly active song.
    if source.is_empty() || s.TryGetMediaPropertiesAsync()?.get()?.Title()?.to_string()!=title {
        return Ok(false)
    }
    let c = capabilities(&s)?;
    let playing = s.GetPlaybackInfo()?.PlaybackStatus()? == Status::Playing;
    let task = match action {
        "play" if !playing && c.play => s.TryPlayAsync()?,
        "pause" if playing && c.pause => s.TryPauseAsync()?,
        "play" if !playing && c.toggle => s.TryTogglePlayPauseAsync()?,
        "pause" if playing && c.toggle => s.TryTogglePlayPauseAsync()?,
        "next" if c.next => s.TrySkipNextAsync()?,
        "previous" if c.previous => s.TrySkipPreviousAsync()?,
        "shuffle" if c.shuffle.is_some() => s.TryChangeShuffleActiveAsync(value!=0.)?,
        "repeat" if c.repeat.is_some() && matches!(value as i32,0..=2) =>
            s.TryChangeAutoRepeatModeAsync(Repeat(value as i32))?,
        "seek" if c.seek && value.is_finite() => {
            let end = s.GetTimelineProperties()?.EndTime()?.Duration;
            if end<=0 {return Ok(false)}
            s.TryChangePlaybackPositionAsync(((value*1e7) as i64).clamp(0,end))?
        }
        _ => return Ok(false)
    };
    task.get()
}
#[tauri::command]
async fn media_control(window:tauri::WebviewWindow,source:String,title:String,action:String,value:f64) -> Result<bool,String> {
    if window.label()!="main" {return Ok(false)}
    tauri::async_runtime::spawn_blocking(move || transport(&source,&title,&action,value).map_err(|e|e.to_string()))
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
#[tauri::command]
async fn project(window:tauri::WebviewWindow, index:usize, enabled:bool) -> Result<(),String> {
    let label = format!("output-{index}");
    if window.label()!="main" && (enabled || window.label()!=label.as_str()) {
        return Err("Controller only".into())
    }
    if let Some(existing) = window.get_webview_window(&label) {
        if !enabled {existing.close().map_err(|e|e.to_string())?;}
        return Ok(())
    }
    if !enabled {return Ok(())}
    let displays = window.available_monitors().map_err(|e|e.to_string())?;
    let target = displays.get(index).ok_or("Display disconnected")?;
    if window.current_monitor().map_err(|e|e.to_string())?.as_ref().map(|m|m.position())==Some(target.position()) {
        return Err("Use another monitor in Extend mode".into())
    }
    let view = tauri::WebviewWindowBuilder::new(window.app_handle(), label,
        tauri::WebviewUrl::App("index.html".into()))
        .title("SELA · Display").visible(false).decorations(false)
        .initialization_script(format!("window.__SELA_OUTPUT={index}"))
        .build().map_err(|e|e.to_string())?;
    let result = view.set_position(*target.position()).and_then(|_|view.set_fullscreen(true))
        .and_then(|_|view.show());
    if result.is_err() {let _ = view.close();}
    result.map_err(|e|e.to_string())
}
fn main(){
    tauri::Builder::default()
        .on_window_event(|window,event|{
            if window.label()=="main" && matches!(event,tauri::WindowEvent::Destroyed) {
                for (label,view) in window.webview_windows() {
                    if label.starts_with("output-") {let _=view.close();}
                }
            }
        })
        .invoke_handler(tauri::generate_handler![current_media,media_sources,media_control,project,pin,mini,immersive,screens,move_screen])
        .run(tauri::generate_context!()).expect("SELA gagal dimulai");
}
