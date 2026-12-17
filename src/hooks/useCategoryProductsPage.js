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

  const [searchParams, setSearchParams] = useSearchParams()
  const pageFromUrl = Number(searchParams.get('page')) || 1; // поточна сторінка з URL, якщо її немає —  1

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

  // ---------- EFFECT ------------ //

  // завантажуємо всі товари категорії при першому рендері або зміні категорії
  useEffect(() => {
    if (!category) return;

    dispatch(
      fetchProducts({
        category,
        size: selectedDiameter ?? undefined,
        page: pageFromUrl,
        target: "CATEGORY", // куди покласти результат
      }),
    );

    if (category === "rims") {
      dispatch(fetchRimsDiameters());
    }
  }, [dispatch, category, pageFromUrl, selectedDiameter]);

  // ---------- ACTIONS ------------ //

  // клік по діаметру
  const handleDiameterClick = (diameter) => {
    setSelectedDiameter(diameter);
   setSearchParams({ page: "1" });
  };

  const resetDiameters = () => {
    setSelectedDiameter(null);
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
    totalPages,
    currentPage, // pageNow: currentPage,
    handleDiameterClick,
    resetDiameters,
    handlePageChange,
  };
};
