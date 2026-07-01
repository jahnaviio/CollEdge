/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  taskId?: string;
  taskTitle?: string;
  action: 'create' | 'update' | 'delete' | 'complete' | 'uncomplete' | 'duplicate' | 'favorite' | 'unfavorite' | 'import';
  details: string;
  timestamp: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>({
  taskId: { type: String },
  taskTitle: { type: String },
  action: {
    type: String,
    enum: ['create', 'update', 'delete', 'complete', 'uncomplete', 'duplicate', 'favorite', 'unfavorite', 'import'],
    required: true,
  },
  details: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
