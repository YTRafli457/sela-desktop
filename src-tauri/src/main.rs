#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod analysis;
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
// Some Windows sessions identify an ad only through the artist field.
fn session_has_metadata(title: &str, artist: &str) -> bool {
    !title.trim().is_empty() || artist.trim().eq_ignore_ascii_case("Spotify")
}
#[test]
fn recognize_artist_only_breaks() {
    assert!(session_has_metadata("", " Spotify "));
    assert!(session_has_metadata(" ", "sPoTiFy"));
    assert!(session_has_metadata("Track", "Artist"));
    assert!(!session_has_metadata("", "Spotify Sessions"));
    assert!(!session_has_metadata(" ", ""));
}
fn snapshot(want_cover: bool, source: &str) -> windows::core::Result<Option<Media>> {
    let (_guard, manager) = sessions()?;
    let Some(session) = select(&manager,source)? else {return Ok(None)};
    let app = session.SourceAppUserModelId()?.to_string();
    let m = session.TryGetMediaPropertiesAsync()?.get()?;
    let title = m.Title()?.to_string();
    let artist = m.Artist()?.to_string();
    if !session_has_metadata(&title, &artist) {return Ok(None)}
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
    window.set_fullscreen(enabled).map_err(|e|e.to_string())?;
    if window.label()=="main" { let _=window.set_focus(); }
    Ok(())
}
#[tauri::command]
fn window_state(window:tauri::WebviewWindow, maximize:bool)->Result<String,String>{
    if window.label()!="main" {return Err("Main window only".into())}
    if maximize {
        window.maximize().map_err(|e|e.to_string())?;
        let _=window.set_focus();
        return Ok("maximized".into())
    }
    if window.is_fullscreen().map_err(|e|e.to_string())? {return Ok("fullscreen".into())}
    if window.is_maximized().map_err(|e|e.to_string())? {return Ok("maximized".into())}
    Ok("windowed".into())
}
#[tauri::command]
fn screens(window:tauri::WebviewWindow)->Result<Vec<String>,String>{
    Ok(window.available_monitors().map_err(|e|e.to_string())?.iter().enumerate().map(|(i,m)|format!("{} · {}×{}",i+1,m.size().width,m.size().height)).collect())
}
#[tauri::command]
fn screen_index(window:tauri::WebviewWindow)->Result<Option<usize>,String>{
    let current=window.current_monitor().map_err(|e|e.to_string())?;
    let displays=window.available_monitors().map_err(|e|e.to_string())?;
    Ok(displays.iter().position(|m|Some(m.position())==current.as_ref().map(|c|c.position())))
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
// No signing secret belongs in the client. Unsigned builds keep release checking only.
const UPDATE_PUBLIC_KEY: Option<&str> = option_env!("SELA_UPDATER_PUBLIC_KEY");
const REPO: &str = "https://github.com/YTRafli457/SELA-Lyrics";
type PendingUpdate = std::sync::Mutex<Option<(tauri_plugin_updater::Update, Vec<u8>)>>;

fn valid_tag(tag: &str) -> bool {
    !tag.is_empty() && tag.len() <= 64 && tag.starts_with(|c:char| c=='v'||c.is_ascii_digit())
        && tag.bytes().all(|c| c.is_ascii_alphanumeric() || b".-_".contains(&c))
}

#[tauri::command]
fn open_link(window:tauri::WebviewWindow,url:String)->Result<(),String>{
    let tag_link=url.strip_prefix(&format!("{REPO}/releases/tag/")).is_some_and(valid_tag);
    let fixed=["", "/blob/main/LICENSE", "/tree/main/ui/fonts", "/issues/new", "/releases"]
        .iter().any(|path| url==format!("{REPO}{path}"))
        || matches!(url.as_str(),"https://trakteer.id/rafli_firdaus11"|"https://raflistudio.vercel.app/sela");
    if window.label()!="main" || !(fixed||tag_link) {return Err("Invalid link".into())}
    std::process::Command::new("explorer.exe").arg(url).spawn().map(|_|()).map_err(|e|e.to_string())
}

#[tauri::command]
fn signed_updates() -> bool {
    UPDATE_PUBLIC_KEY.is_some_and(|v|!v.trim().is_empty())
}
#[tauri::command]
async fn prepare_update(window:tauri::WebviewWindow,tag:String) -> Result<u64,String> {
    use tauri::{Emitter,Manager};
    use tauri_plugin_updater::UpdaterExt;
    if !signed_updates() || window.label()!="main" || !valid_tag(&tag) {return Err("Unavailable".into())}
    let base=format!("{REPO}/releases/download/{tag}/");
    let manifest = format!("{base}sela-preview.json").parse().map_err(|_| "Invalid URL")?;
    let updater=window.app_handle().updater_builder()
        .timeout(std::time::Duration::from_secs(65)).endpoints(vec![manifest])
        .and_then(|b| b.build()).map_err(|e|e.to_string())?;
    let update=updater.check().await.map_err(|e|e.to_string())?.ok_or("No newer build")?;
    if update.version.trim_start_matches('v')!=tag.trim_start_matches('v')
        || !update.download_url.as_str().starts_with(&base) || !update.download_url.path().to_lowercase().ends_with(".exe"){
        return Err("Wrong installer".into())
    }
    let mut received=0u64;
    let package=update.download(|chunk,total|{
        received+=chunk as u64;
        let _=window.emit("update-progress",(received,total));
    },||{}).await.map_err(|e|e.to_string())?;
    update.verify(&package).map_err(|e|e.to_string())?;
    let bytes=package.len() as u64;
    *window.state::<PendingUpdate>().lock().map_err(|_|"Busy")?=Some((update,package));
    Ok(bytes)
}
#[tauri::command]
fn finish_update(window:tauri::WebviewWindow,tag:String,install:bool)->Result<(),String>{
    if window.label()!="main"||!signed_updates(){return Err("Unavailable".into())}
    if install && window.webview_windows().keys().any(|key| key.starts_with("output-")){
        return Err("Displays active".into())
    }
    let (update,package)=window.state::<PendingUpdate>().lock().map_err(|_|"Busy")?.take().ok_or("No package")?;
    if !install {return Ok(())}
    if update.version.trim_start_matches('v')!=tag.trim_start_matches('v'){return Err("Wrong version".into())}
    update.verify(&package).map_err(|e|e.to_string())?;
    update.install(package).map_err(|e|e.to_string())
}

fn main(){
    tauri::Builder::default()
        .manage(PendingUpdate::default())
        .setup(|app|{
            if let Some(key)=UPDATE_PUBLIC_KEY.filter(|v|!v.trim().is_empty()){
                app.handle().plugin(tauri_plugin_updater::Builder::new().pubkey(key.to_string()).build())?;
            }
            Ok(())
        })
        .on_window_event(|window,event|{
            if window.label()=="main" && matches!(event,tauri::WindowEvent::Destroyed) {
                for (label,view) in window.webview_windows() {
                    if label.starts_with("output-") {let _=view.close();}
                }
            }
        })
        .invoke_handler(tauri::generate_handler![analysis::visual_audio,open_link,signed_updates,prepare_update,finish_update,current_media,media_sources,media_control,project,pin,mini,immersive,window_state,screens,screen_index,move_screen])
        .run(tauri::generate_context!()).expect("SELA gagal dimulai");
}
