import s from "./HomePage.module.css";

import LoaderComponent from "../../components/Loader/Loader";
import { CategoryList } from "../../components/CategoryList/CategoryList";
import { SearchBar } from "../../components/SearchBar/SearchBar";
import { ProductsCatalog } from "../../components/ProductsCatalog/ProductsCatalog";

import { useHomeProductsPage } from "../../hooks/useHomeProductsPage";
import Pagination from "../../components/Pagination/Pagination";
import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearSearchResult } from "../../redux/catalog/slice";
import { ProductsOfDay } from "../../components/ProductsOfDay/ProductsOfDay";
// import { Helmet } from "react-helmet";

import { Seo } from "../../components/Seo/Seo";

// const category = ["loader", "industrial", "agricultural", 'car' "rims"];

const HomePage = () => {
  const {
    products, // []
    hasSearched,
    isLoading,
    currentPage,
    totalPages, //всього сторінок
    handlePageChange,
  } = useHomeProductsPage();

  // //кількість сторінок для пагінації (при фільтрі за діаметром/при всіх дисках)
  // const pagesArray = useMemo(
  //   () => Array.from({ length: totalPages }, (_, i) => i + 1),
  //   [totalPages],
  // );
  const pagesArray = [...Array(totalPages)].map((_, i) => i + 1);

  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearSearchResult());
  }, [dispatch]);

  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Tires & Wheels — Магазин шин та дисків",
    alternateName: ["Tires & Wheels", "TiresWheels"],
    // url: "https://tire-store-client.vercel.app/",
    url: "https://tireswheels.com.ua/",
  };

  return (
    <main>
      {/* <div className={s.homePage}> */}
      <Seo
        title="Шини для спецтехніки, сільгосптехніки та легкових авто"
        description="Оригінальні шини для сільськогосподарської, спеціальної техніки та легкових автомобілів. Офіційний дилер, прямі поставки від виробників, доставка по Україні."
        canonicalPath="/"
        schema={homeSchema}
      />

      <section className={s.hero}>
        <div className="container">
          <h1>
            Шини для будь-якої <span>техніки</span>
          </h1>
          <p>
            Великий вибір шин для навантажувачів, сільськогосподарської та
            промислової техніки.
          </p>
        </div>
      </section>

      <section className={s.category}>
        <CategoryList />
      </section>

      <section className={s.searchBar}>
        <SearchBar />

        {isLoading ? (
          <LoaderComponent />
        ) : products.length > 0 ? (
          <div className="container">
            <ProductsCatalog products={products} />

            <Pagination
              pages={pagesArray}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          </div>
        ) : (
          hasSearched && products.length === 0 && <p>Нічого не знайдено.</p>
        )}
      </section>

      <section>
        <div className="container">
          <ProductsOfDay />
        </div>
      </section>

      {/* </div> */}
    </main>
  );
};

export default HomePage;
