package com.casal.firmino;

/* Monta um vídeo MP4 (H.264) a partir de quadros JPEG enviados pelo app (story animado do clima). */
public class CfVideo {
    static android.media.MediaCodec cod = null;
    static android.media.MediaMuxer mux = null;
    static android.view.Surface sup = null;
    static int trilha = -1, n = 0, fps = 24, largura = 720, altura = 1280;
    static long saidos = 0;
    static boolean muxIniciado = false;
    static java.io.File arq = null;

    public static synchronized String iniciar(android.content.Context ctx, int w, int h, int quadros) {
        try {
            cancelar();
            if (android.os.Build.VERSION.SDK_INT < 23) return "err:android antigo";
            largura = w - (w % 16); altura = h - (h % 16); fps = Math.max(10, Math.min(30, quadros)); n = 0; saidos = 0; muxIniciado = false; trilha = -1;
            android.media.MediaFormat f = android.media.MediaFormat.createVideoFormat("video/avc", largura, altura);
            f.setInteger(android.media.MediaFormat.KEY_COLOR_FORMAT, android.media.MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
            f.setInteger(android.media.MediaFormat.KEY_BIT_RATE, 5000000);
            f.setInteger(android.media.MediaFormat.KEY_FRAME_RATE, fps);
            f.setInteger(android.media.MediaFormat.KEY_I_FRAME_INTERVAL, 1);
            cod = android.media.MediaCodec.createEncoderByType("video/avc");
            cod.configure(f, null, null, android.media.MediaCodec.CONFIGURE_FLAG_ENCODE);
            sup = cod.createInputSurface();
            cod.start();
            arq = new java.io.File(ctx.getCacheDir(), "cf_story.mp4");
            if (arq.exists()) arq.delete();
            mux = new android.media.MediaMuxer(arq.getAbsolutePath(), android.media.MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            return "ok:" + largura + "x" + altura;
        } catch (Throwable e) {
            cancelar();
            return "err:" + e.getMessage();
        }
    }

    public static synchronized String quadro(String b64) {
        try {
            if (cod == null) return "err:parado";
            byte[] b = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
            android.graphics.Bitmap bm = android.graphics.BitmapFactory.decodeByteArray(b, 0, b.length);
            if (bm == null) return "err:quadro";
            android.graphics.Canvas c = sup.lockHardwareCanvas();
            c.drawBitmap(bm, null, new android.graphics.Rect(0, 0, largura, altura), new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG));
            sup.unlockCanvasAndPost(c);
            bm.recycle();
            n++;
            drenar(false);
            return "ok:" + n;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    static void drenar(boolean fim) {
        android.media.MediaCodec.BufferInfo bi = new android.media.MediaCodec.BufferInfo();
        long espera = fim ? 10000 : 0;
        int vazios = 0;
        while (true) {
            int i = cod.dequeueOutputBuffer(bi, espera);
            if (i == android.media.MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!fim) return;
                if (++vazios > 200) return;
                continue;
            }
            if (i == android.media.MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                trilha = mux.addTrack(cod.getOutputFormat()); mux.start(); muxIniciado = true;
                continue;
            }
            if (i < 0) continue;
            java.nio.ByteBuffer out = cod.getOutputBuffer(i);
            if ((bi.flags & android.media.MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) bi.size = 0;
            if (bi.size > 0 && muxIniciado && out != null) {
                /* tempo de cada quadro pelo número dele: o vídeo fica com a velocidade certa, não importa quanto o celular demorou */
                bi.presentationTimeUs = saidos * 1000000L / fps; saidos++;
                out.position(bi.offset); out.limit(bi.offset + bi.size);
                mux.writeSampleData(trilha, out, bi);
            }
            cod.releaseOutputBuffer(i, false);
            if ((bi.flags & android.media.MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return;
        }
    }

    public static synchronized String fim(android.content.Context ctx) {
        try {
            if (cod == null) return "err:parado";
            cod.signalEndOfInputStream();
            drenar(true);
            cod.stop(); cod.release(); cod = null;
            if (sup != null) { sup.release(); sup = null; }
            if (muxIniciado) mux.stop();
            mux.release(); mux = null;
            return arq != null && arq.length() > 0 ? "ok:" + arq.getAbsolutePath() : "err:vazio";
        } catch (Throwable e) {
            cancelar();
            return "err:" + e.getMessage();
        }
    }

    public static synchronized void cancelar() {
        try { if (cod != null) { cod.stop(); } } catch (Throwable e) { }
        try { if (cod != null) { cod.release(); } } catch (Throwable e) { }
        cod = null;
        try { if (sup != null) sup.release(); } catch (Throwable e) { }
        sup = null;
        try { if (mux != null) { if (muxIniciado) mux.stop(); mux.release(); } } catch (Throwable e) { }
        mux = null; muxIniciado = false;
    }
}
