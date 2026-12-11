const pluginId = "cuytv-plugin-vampi-tv";
const title = "Vampi TV";
const mediaKind = "channel";
const origins = new Set(["https://stream.arcast.net:4443","https://w2.manasat.com","https://genexservicios.com:19360","https://cdn.mycloudstream.io"]);

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function items(catalog) {
    if (!Array.isArray(catalog.items)) throw new TypeError("El catálogo requiere items.");
    return catalog.items.filter(item => {
        if (item?.kind !== mediaKind || typeof item.id !== "string" || typeof item.title !== "string" || !item.credit) return false;
        try {
            const url = new URL(item.videoUrl);
            return url.protocol === "https:" && origins.has(url.origin) && !url.username && !url.password &&
                (mediaKind === "channel" || item.license === "PDM-1.0");
        } catch {
            return false;
        }
    }).map(item => ({...item,ref:pluginId + "/" + item.id}));
}

export const doors = {
    "home.getRows": (_params, catalog) => [{id:pluginId,title,items:items(catalog)}],
    "catalog.search": ({query},catalog) => {
        if (typeof query !== "string") throw new TypeError("La consulta debe ser texto.");
        const term = normalize(query.trim());
        return items(catalog).filter(item => normalize([item.title,...(item.genres || [])].join(" ")).includes(term));
    }
};
