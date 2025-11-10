// ...existing code...
import { useEffect, useState, useCallback } from "react";
import { CharacterService } from "../../src/data/services/character.service";
import { Character } from "../../src/domain/models/Character.model";

export const useCharacters = (initialPage: number = 1) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(initialPage);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const fetchCharacters = async (pageNumber: number, query: string = "") => {
    try {
      setLoading(true);
      setError(null);

      // Si hay búsqueda, pedir más ítems para aumentar la probabilidad de encontrar coincidencias
      const limit = query ? 100 : 10;
      const response = await CharacterService.getCharacters(pageNumber, limit, query);

      // Logging temporal para depurar la forma de la respuesta
      console.log("getCharacters response:", response);

      // Normalizar items (protección si la API devuelve otra forma)
      const items = Array.isArray((response as any).items)
        ? (response as any).items
        : [];

      // Si hay query, filtrar localmente por nombre (case-insensitive) como fallback
      const normalizedQuery = query?.trim().toLowerCase() || "";
      const filtered = normalizedQuery
        ? items.filter(
            (c: any) =>
              c &&
              typeof c.name === "string" &&
              c.name.toLowerCase().includes(normalizedQuery)
          )
        : items;

      if (pageNumber === 1) {
        setCharacters(filtered);
      } else {
        setCharacters((prev) => [...prev, ...filtered]);
      }

      // Manejar meta/hasMore de forma segura (si hay búsqueda, asumimos no más páginas)
      if (normalizedQuery) {
        setHasMore(false);
      } else if ((response as any).meta && typeof (response as any).meta.currentPage !== "undefined" && typeof (response as any).meta.totalPages !== "undefined") {
        setHasMore(response.meta.currentPage < response.meta.totalPages);
      } else if ((response as any).total !== undefined && (response as any).limit !== undefined) {
        const totalPages = Math.ceil((response as any).total / (response as any).limit);
        setHasMore(pageNumber < totalPages);
      } else {
        // Fallback: si recibimos menos items que el limit asumimos que no hay más
        setHasMore(items.length >= limit);
      }
    } catch (err) {
      setError("Error al cargar personajes. Intenta nuevamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      setPage(1);
      fetchCharacters(1, query);
    }, 300);

    setSearchTimeout(timeout);
  }, [searchTimeout]);

  // Limpieza del timeout al desmontar
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  useEffect(() => {
    // Carga inicial
    fetchCharacters(initialPage, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchCharacters(nextPage, searchQuery);
    }
  };

  const refresh = () => {
    setPage(1);
    fetchCharacters(1, searchQuery);
  };

  const clearSearch = () => {
    // Limpiar cualquier timeout pendiente
    if (searchTimeout) {
      clearTimeout(searchTimeout);
      setSearchTimeout(null);
    }

    setSearchQuery("");
    setPage(1);
    // Cargar la lista sin filtro
    fetchCharacters(1, "");
  };

  return {
    characters,
    loading,
    error,
    loadMore,
    refresh,
    hasMore,
    searchQuery,
    handleSearch,
    clearSearch,
  };
};
// ...existing code...