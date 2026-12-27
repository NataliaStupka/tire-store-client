//вся логіка CategoryTirePage
//redux, dispatch, selectors, useParams, useEffect, локальний state, (notFound, pagesArray)

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import {
  selectCurrentPage,
  selectIsError,
  selectIsLoading,
  selectTotalPages,
  selectRimsDiameters,
  selectCategoryResults,
} from "../redux/catalog/selectors";
import { fetchProducts, fetchRimsDiameters } from "../redux/catalog/operations";

export const useCategoryProductsPage = () => {
  const dispatch = useDispatch();
  const { item: category } = useParams(); //яка категорія

  const [searchParams, setSearchParams] = useSearchParams();
  const pageFromUrl = Number(searchParams.get("page")) || 1; // поточна сторінка з URL, якщо її немає —  1

  // ---------- STATE ------------ //

  const products = useSelector(selectCategoryResults); // ⁉️

  //page
  const currentPage = useSelector(selectCurrentPage);
  const totalPages = useSelector(selectTotalPages);

  const isLoading = useSelector(selectIsLoading);
  const isError = useSelector(selectIsError);

  //обраний діаметр
  const rimsDiameters = useSelector(selectRimsDiameters);

  const [selectedDiameter, setSelectedDiameter] = useState(null);
  const [searchSize, setSearchSize] = useState(""); // Текст пошуку всередині категорії

  // ---------- EFFECT ------------ //

// При зміні категорії в URL скидаємо пошук і діаметр
  useEffect(() => {
    setSearchSize("");
    setSelectedDiameter(null);
  }, [category]);

  // завантажуємо всі товари категорії при першому рендері або зміні категорії
  useEffect(() => {
    if (!category) return;

// Якщо введено текст у пошук — шукаємо за ним, інакше за обраним діаметром
const activeSize = searchSize.trim() || selectedDiameter || undefined;

    dispatch(
      fetchProducts({
        category,
        size: activeSize,
        page: pageFromUrl,
        target: "CATEGORY", // куди покласти результат
      }),
    );

    if (category === "rims") {
      dispatch(fetchRimsDiameters());
    }
  }, [dispatch, category, pageFromUrl, selectedDiameter, searchSize]);

  // ---------- ACTIONS ------------ //
const handleSearchSizeChange = (value) => {
  setSearchSize(value);
  if(value.trim()) {
    setSelectedDiameter(null); // Якщо почали вводити розмір вручну, знімаємо кнопку діаметра
  }
  setSearchParams({page: '1'})
}

  // клік по діаметру
  const handleDiameterClick = (diameter) => {
    setSelectedDiameter(diameter);
     setSearchSize("");
    setSearchParams({ page: "1" });
  };

  const resetDiameters = () => {
    setSelectedDiameter(null);
     setSearchSize("");
    setSearchParams({ page: "1" });
  };

  const handlePageChange = (pageNum) => {
    setSearchParams({ page: String(pageNum) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ========== RETURN ========== //
  return {
    category,
    products,
    rimsDiameters,
    isLoading,
    isError,
    selectedDiameter,
    searchSize,
    totalPages,
    currentPage, // pageNow: currentPage,
    handleSearchSizeChange,
    handleDiameterClick,
    resetDiameters,
    handlePageChange,
  };
};
