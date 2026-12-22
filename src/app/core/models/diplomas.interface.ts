
export interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiplomasResponse {
  status: boolean;
  code: number;
  payload: {
    data: Diploma[];
    metadata: { page: number; limit: number; total: number; totalPages: number };
  };
}
 export interface DiplomaDetailsResponse {
   status: boolean;
   code: number;
   payload: { diploma: Diploma };
 }
