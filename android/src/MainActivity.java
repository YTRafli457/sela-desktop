package studio.rafli.sela.android;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.*;
import android.media.MediaMetadata;
import android.media.session.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/";
    private static final int OPEN_LRC = 16;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private WebView view;
    private boolean live, ready;
    private ComponentName access;
    private MediaSessionManager sessions;
    private int importId;
    private Future<?> search;
    private String queryTitle, queryArtist;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        sessions = getSystemService(MediaSessionManager.class);
        access = new ComponentName(this, MediaAccess.class);
        view = new WebView(this);
        view.setBackgroundColor(0xff100f19);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xff100f19);
        frame.addView(view);
        frame.setOnApplyWindowInsetsListener((v,insets)->{
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(frame);
        WebSettings s = view.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                String url=req.getUrl().toString();
                if (url.startsWith(HOME)) {
                    String file=url.substring(HOME.length());
                    if(file.matches("[A-Za-z0-9_/-]+[.](html|js|css|woff|svg)")){
                        String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":
                            file.endsWith(".woff")?"font/woff":file.endsWith(".svg")?"image/svg+xml":"text/html";
                        try {return new WebResourceResponse(mime,file.endsWith(".woff")?null:"utf-8",getAssets().open(file));}
                        catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","utf-8",null);
            }
            @Override public void onPageFinished(WebView v,String url){
                if(url.equals(HOME+"index.html")){ready=true;refresh();}
            }
        });
        view.addJavascriptInterface(new Bridge(),"Sela");
        view.loadUrl(HOME+"index.html");
    }

    private String text(MediaMetadata meta,String key) {
        CharSequence raw=meta.getText(key);
        if(raw==null)return "";
        return raw.subSequence(0,Math.min(raw.length(),256)).toString().trim();
    }
    private JSONObject readSession() throws Exception {
        JSONObject data=new JSONObject();
        if(!getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(access))
            return data.put("access",false);
        data.put("access",true);
        int best=-1;
        for(MediaController c:sessions.getActiveSessions(access)){
            PlaybackState p=c.getPlaybackState();
            MediaMetadata m=c.getMetadata();
            if(p==null||m==null)continue;
            boolean playing=p.getState()==PlaybackState.STATE_PLAYING;
            if(!playing&&p.getState()!=PlaybackState.STATE_PAUSED&&p.getState()!=PlaybackState.STATE_BUFFERING)continue;
            String title=text(m,MediaMetadata.METADATA_KEY_TITLE);
            if(title.isEmpty())title=text(m,MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            int score=SessionClock.priority(c.getPackageName(),playing);
            if(title.isEmpty()||score<=best)continue;
            best=score;
            String artist=text(m,MediaMetadata.METADATA_KEY_ARTIST);
            if(artist.isEmpty())artist=text(m,MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
            if(artist.isEmpty())artist=text(m,MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE);
            long duration=m.getLong(MediaMetadata.METADATA_KEY_DURATION);
            float speed=playing?p.getPlaybackSpeed():0;
            data.put("app",c.getPackageName()).put("title",title).put("artist",artist)
                .put("album",text(m,MediaMetadata.METADATA_KEY_ALBUM)).put("playing",playing)
                .put("duration",Math.max(0,duration)).put("speed",speed)
                .put("position",SessionClock.position(p.getPosition(),p.getLastPositionUpdateTime(),
                    SystemClock.elapsedRealtime(),speed,duration));
        }
        return data;
    }

    private void send(String method,JSONObject payload){
        if(view!=null&&ready)view.evaluateJavascript("window."+method+"("+payload.toString()+")",null);
    }
    private final Runnable poll=new Runnable(){
        public void run(){
            if(!live||!ready)return;
            try{
                JSONObject data=readSession();
                queryTitle=data.optString("title");queryArtist=data.optString("artist");
                send("session",data);
            }catch(Exception e){send("session",new JSONObject());}
            main.postDelayed(this,650);
        }
    };
    private void refresh(){main.removeCallbacks(poll);if(live&&ready)main.post(poll);}
    @Override protected void onResume(){super.onResume();live=true;view.onResume();refresh();}
    @Override protected void onPause(){live=false;main.removeCallbacks(poll);view.onPause();super.onPause();}
    @Override protected void onDestroy(){
        io.shutdownNow();ready=false;main.removeCallbacksAndMessages(null);
        view.removeJavascriptInterface("Sela");view.destroy();view=null;super.onDestroy();
    }
    @Override public void onBackPressed(){
        view.evaluateJavascript("window.closeSheet && window.closeSheet()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    private static String read(InputStream stream,int limit) throws IOException {
        try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){
                if(out.size()+n>limit||Thread.currentThread().isInterrupted())throw new IOException();
                out.write(buf,0,n);
            }
            return out.toString("UTF-8");
        }
    }
    private void result(int id,String type,String text){
        main.post(()->{
            try{send("response",new JSONObject().put("id",id).put("type",type).put("text",text));}
            catch(Exception ignored){}
        });
    }
    private void fetch(int id,String title,String artist){
        HttpURLConnection conn=null;
        try{
            Uri u=Uri.parse("https://lrclib.net/api/search").buildUpon()
                .appendQueryParameter("track_name",title).appendQueryParameter("artist_name",artist).build();
            conn=(HttpURLConnection)new URL(u.toString()).openConnection();
            conn.setConnectTimeout(6000);conn.setReadTimeout(8000);conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent","SELA Lyrics Android/0.1 (https://github.com/YTRafli457/SELA-Lyrics)");
            if(conn.getResponseCode()!=200)throw new IOException();
            result(id,"remote",read(conn.getInputStream(),2097152));
        }catch(Exception e){result(id,"network","");}
        finally{if(conn!=null)conn.disconnect();}
    }
    private final class Bridge {
        @JavascriptInterface public void settings(){main.post(()->{
            if(!live)return;
            try{startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));}
            catch(ActivityNotFoundException e){startActivity(new Intent(Settings.ACTION_SETTINGS));}
        });}
        @JavascriptInterface public void lookup(int id,String title,String artist){main.post(()->{
            if(!live||!title.equals(queryTitle)||!artist.equals(queryArtist)){result(id,"network","");return;}
            if(search!=null)search.cancel(true);
            search=io.submit(()->fetch(id,title,artist));
        });}
        @JavascriptInterface public void open(int id){main.post(()->{
            if(!live)return;
            importId=id;
            try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),OPEN_LRC);}
            catch(ActivityNotFoundException e){result(id,"bad","");}
        });}
    }
    @Override protected void onActivityResult(int request,int code,Intent data){
        super.onActivityResult(request,code,data);
        if(request!=OPEN_LRC)return;
        int id=importId;Uri uri=data==null?null:data.getData();
        if(code!=RESULT_OK||uri==null){result(id,"cancel","");return;}
        if(!"content".equals(uri.getScheme())){result(id,"bad","");return;}
        io.execute(()->{
            try{result(id,"local",read(getContentResolver().openInputStream(uri),262144));}
            catch(Exception e){result(id,"bad","");}
        });
    }
}
