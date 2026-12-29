import { z } from 'zod';
import { CAC_LOAI_DON_VI } from '@/core/kieu';
import { phanTrang, tuKhoa } from './common';

export const dsDonViQuery = z.strictObject({ ...phanTrang, loai: z.enum(CAC_LOAI_DON_VI).optional(), tuKhoa });
export type LocDonVi = z.output<typeof dsDonViQuery>;
