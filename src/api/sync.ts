import { api, toApiError } from './client';
import type { CampusVersion, Paginated, UUID } from '../types/models';

export const syncApi = {
  async getVersion(campus_id: UUID): Promise<CampusVersion> {
    try {
      const { data } = await api.get<CampusVersion>(`/sync/version/${campus_id}/`);
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },
  async listVersions(): Promise<Paginated<CampusVersion>> {
    try {
      const { data } = await api.get<Paginated<CampusVersion>>('/sync/version/');
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },
};
