import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

/** One visit to a short link. Never add the IP address: it's personal data. */
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Click {
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  linkId: Types.ObjectId;

  /** Only the site name, like `google.com`. */
  @Prop({ type: String })
  referrer?: string;

  @Prop({ type: String })
  userAgent?: string;

  /** The time of the visit. Filled in by Mongoose (see `timestamps`). */
  createdAt: Date;
}

export const ClickSchema = SchemaFactory.createForClass(Click);

// For the stats: the clicks of one link in a range of days.
ClickSchema.index({ linkId: 1, createdAt: 1 });
