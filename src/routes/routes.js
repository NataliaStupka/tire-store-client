
import { createProductSlug } from "../utils/createProductSlug";

export const routes = {
  //product: (id) => `/product/${id}`,
  product: (productOrId) => `/product/${createProductSlug(productOrId)}`, // формує нові красиві URL
  category: (item) => `/category/${item}`,
}

