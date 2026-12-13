import { api } from "@platform/api/index.js";
import { type Catalog, type Item, setLevels } from "../../entities/model.ts";

let catalog: Promise<Catalog> | undefined;
export function shopCatalog(): Promise<Catalog> {
  catalog ??= api("shop")
    .then((data: Catalog) => {
      setLevels(data.rewards);
      return data;
    })
    .catch((error) => {
      catalog = undefined;
      throw error;
    });
  return catalog;
}

export function shopCategory(item: Item) {
  return item.id === "gasolina" ? "maquinas" : item.category;
}
