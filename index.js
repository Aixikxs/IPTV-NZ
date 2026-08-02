export default {
  async fetch(request, env, ctx) {
    try {
      // Faz a requisição simulando um navegador real (evita bloqueios)
      const res = await fetch("https://superflixapi.pro/lista?category=canais&format=json", {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });

      const data = await res.json();
      // Trata caso a API devolva uma lista direta ou um objeto envolvido
      const canais = Array.isArray(data) ? data : (data.canais || data.data || []);

      let m3u = "#EXTM3U\n";

      for (const item of canais) {
        const nome = item.nome || item.title || item.name || "Canal";
        const logo = item.logo || item.poster || item.image || "";
        const stream = item.url || item.player || item.link || item.stream || "";
        const id = item.id || "";

        if (stream) {
          m3u += `#EXTINF:-1 tvg-id="${id}" tvg-logo="${logo}",${nome}\n${stream}\n`;
        }
      }

      return new Response(m3u, {
        headers: {
          "Content-Type": "audio/x-mpegurl; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (e) {
      // Se der qualquer erro, devolve um M3U válido com o aviso em vez de travar o app
      return new Response(`#EXTM3U\n#EXTINF:-1,Erro ao carregar canais: ${e.message}\nhttp://0.0.0.0`, {
        headers: { "Content-Type": "audio/x-mpegurl; charset=utf-8" }
      });
    }
  }
};
