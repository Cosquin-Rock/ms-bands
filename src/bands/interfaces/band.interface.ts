export interface Band {
  _id?: string;
  id?: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  color: string;
  allDay: boolean;
  location: string;
  attendees: string[];
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetBandsResponse {
  success: boolean;
  data: Band[];
}
