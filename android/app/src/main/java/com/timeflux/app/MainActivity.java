package com.timeflux.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugin próprio do TimeFlux: baixar e instalar atualizações (v1.0.1).
        registerPlugin(AtualizadorPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
