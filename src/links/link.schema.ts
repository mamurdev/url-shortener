import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Link {
  /** Filled in by Mongoose. */
  _id: Types.ObjectId;

  // The unique index is what guarantees that two links never share a code.
  @Prop({ type: String, required: true, unique: true })
  code: string;

  @Prop({ type: String, required: true })
  url: string;

  /** Filled in by Mongoose (see `timestamps`). */
  createdAt: Date;
}

export const LinkSchema = SchemaFactory.createForClass(Link);
