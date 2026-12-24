import type { Page } from "@farm-playwright";
import type { Catalog } from "../../client/src/entities/model.ts";
import { testUrl } from "./platform.ts";

export async function shopCatalog(page: Page) {
  const response = await page.request.get(`${testUrl()}/api/shop`);
  if (!response.ok()) throw Error("Catálogo indisponível");
  const catalog: Catalog = await response.json();
  function item(id: string) {
    const offer = catalog.items.find((entry) => entry.id === id);
    if (!offer) throw Error(`Oferta ausente na loja de teste: ${id}`);
    return offer;
  }
  return { ...catalog, item };
}
