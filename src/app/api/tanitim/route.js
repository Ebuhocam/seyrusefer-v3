import { medyaDeposu } from "@/lib/sunucu/medya";

// Tanıtım filmi R2'den parça parça (Range) sunulur: iPhone Safari video için bunu şart koşar
const ANAHTAR = "tanitim/seyrusefer-tanitim.mp4";

export async function GET(request) {
  const depo = await medyaDeposu();
  if (!depo) return new Response("Medya deposu yok", { status: 404 });

  const aralik = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  const bas = await depo.head(ANAHTAR);
  if (!bas) return new Response("Film bulunamadı", { status: 404 });
  const boyut = bas.size;
  const ortak = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400",
    ETag: bas.httpEtag,
  };

  if (!aralik) {
    const nesne = await depo.get(ANAHTAR);
    return new Response(nesne.body, { headers: { ...ortak, "Content-Length": String(boyut) } });
  }

  let ilk = aralik[1] === "" ? null : Number(aralik[1]);
  let son = aralik[2] === "" ? null : Number(aralik[2]);
  if (ilk === null) {
    // "bytes=-500": son 500 bayt
    ilk = Math.max(0, boyut - (son ?? 0));
    son = boyut - 1;
  } else {
    son = son === null ? boyut - 1 : Math.min(son, boyut - 1);
  }
  if (ilk > son || ilk >= boyut) {
    return new Response(null, { status: 416, headers: { ...ortak, "Content-Range": `bytes */${boyut}` } });
  }
  const nesne = await depo.get(ANAHTAR, { range: { offset: ilk, length: son - ilk + 1 } });
  return new Response(nesne.body, {
    status: 206,
    headers: { ...ortak, "Content-Length": String(son - ilk + 1), "Content-Range": `bytes ${ilk}-${son}/${boyut}` },
  });
}
