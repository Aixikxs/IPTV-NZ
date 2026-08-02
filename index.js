export default {
  async fetch(request, env, ctx) {
    try {
      // 1. Puxa os dados em JSON da SuperFlix
      const res = await fetch("https://superflixapi.pro/lista?category=canais&format=json");
      const canais = await res.json();

      // 2. Cria o cabeçalho do arquivo M3U
      let m3u = "#EXTM3U\n";

      // 3. Converte cada canal para o formato de playlist
      for (const item of canais) {
        const nome = item.nome || item.title || "Canal";
        const logo = item.logo || item.poster || "";
        const stream = item.url || item.player || item.link || "";
        const id = item.id || "";

        if (stream) {
          m3u += `#EXTINF:-1 tvg-id="${id}" tvg-logo="${logo}",${nome}\n${stream}\n`;
        }
      }

      // 4. Retorna a lista pronta para o IPTV UHF
      return new Response(m3u, {
        headers: {
          "Content-Type": "audio/x-mpegurl; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (e) {
      return new Response("Erro ao converter lista: " + e.message, { status: 500 });
    }
  }
};
