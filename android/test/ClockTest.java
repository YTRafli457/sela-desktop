package studio.rafli.sela.android;
public class ClockTest {
    public static void main(String[] args) {
        assert SessionClock.position(1500,100,600,1,9000)==2000;
        assert SessionClock.position(1500,100,600,0,9000)==1500;
        assert SessionClock.position(-1,100,600,1,9000)==-1;
        assert SessionClock.position(4000,100,600,2,4900)==4900;
        assert SessionClock.position(5000,0,600,1,0)==5000;
        assert SessionClock.priority("com.spotify.music",true)>SessionClock.priority("echo",true);
        assert SessionClock.priority("echo",true)>SessionClock.priority("com.spotify.music",false);
        System.out.println("Player priority, pause, unknown position and timeline passed.");
    }
}
