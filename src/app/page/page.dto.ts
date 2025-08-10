import { CourseResponseDTO } from "../services/course.dto";
import { PaginationDTO } from "./pagination.dto";

export interface PageDTO {
  list: CourseResponseDTO[];
  paginationDTO: PaginationDTO;
}