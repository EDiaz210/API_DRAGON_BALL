import {
    Character,
    CharactersResponse,
} from "../../domain/models/Character.model";
import { apiClient } from "./api.config";

/**
 * Servicio de Personajes
 * Maneja todas las peticiones relacionadas con personajes
 */
export class CharacterService {
  /**
   * ENDPOINT 1: Obtener lista de personajes con paginación
   * GET /characters?page={page}&limit={limit}
   */
  static async getCharacters(
    page: number = 1,
    limit: number = 10,
    search: string = ""
): Promise<CharactersResponse> {
    try {
        // Intentamos enviar múltiples nombres de parámetro para el filtro de búsqueda
        // (algunas APIs usan `name`, otras `search` o `q`). Esto es temporal para depurar.
        const params = { page, limit, name: search, search, q: search } as any;

        console.log("GET /characters params:", params);

        const response = await apiClient.get<any>("/characters", {
          params,
        });

        const data = response.data;

        // Logging de la respuesta para depuración
        console.log("GET /characters raw response.data:", data);

        // Si la API ya devuelve la estructura paginada esperada
        if (data && Array.isArray(data.items) && data.meta) {
          return data as CharactersResponse;
        }

        // Si la API devuelve directamente un array de personajes
        if (Array.isArray(data)) {
          const items = data as any[];
          const normalized: CharactersResponse = {
            items,
            meta: {
              totalItems: items.length,
              itemCount: items.length,
              itemsPerPage: limit,
              totalPages: Math.max(1, Math.ceil(items.length / limit)),
              currentPage: page,
            },
            links: { first: "", previous: "", next: "", last: "" },
          };
          return normalized;
        }

        // Si la API devuelve un objeto con 'results' o 'data', intentar extraer
        if (data && Array.isArray((data as any).results)) {
          const items = (data as any).results;
          const normalized: CharactersResponse = {
            items,
            meta: {
              totalItems: items.length,
              itemCount: items.length,
              itemsPerPage: limit,
              totalPages: 1,
              currentPage: page,
            },
            links: { first: "", previous: "", next: "", last: "" },
          };
          return normalized;
        }

        // Fallback seguro: devolver estructura vacía en lugar de lanzar para no romper la UI
        return {
          items: [],
          meta: {
            totalItems: 0,
            itemCount: 0,
            itemsPerPage: limit,
            totalPages: 1,
            currentPage: page,
          },
          links: { first: "", previous: "", next: "", last: "" },
        } as CharactersResponse;
    } catch (error) {
        console.error("Error al obtener personajes:", error);
        throw error;
    }
}

  /**
   * ENDPOINT 2: Obtener un personaje por ID
   * GET /characters/{id}
   *
   * Retorna toda la información del personaje, incluyendo:
   * - Datos básicos (nombre, ki, raza, etc.)
   * - Transformaciones (array de transformaciones)
   * - Planeta de origen
   */
  static async getCharacterById(id: number): Promise<Character> {
    try {
      const response = await apiClient.get<Character>(`/characters/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener personaje ${id}:`, error);
      throw error;
    }
  }
}
