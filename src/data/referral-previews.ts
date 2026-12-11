import records from './referral-previews.json';
import { parseReleasePreviews } from '../lib/release-preview';
// Public, reviewed metadata only. Geometry and vectors are forbidden by the strict schema.
export const referralPreviews = parseReleasePreviews(records);
