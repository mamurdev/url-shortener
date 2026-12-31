import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, mongo } from 'mongoose';
import { CodeGenerator } from './code-generator.js';
import { Link } from './link.schema.js';

const MAX_ATTEMPTS = 5;
const DUPLICATE_KEY = 11000;

/** Every database query for links lives here. */
@Injectable()
export class LinksService {
  constructor(
    @InjectModel(Link.name) private readonly linkModel: Model<Link>,
    private readonly codeGenerator: CodeGenerator,
  ) {}

  async create(url: string): Promise<Link> {
    // Save first and let the unique index refuse a taken code. Checking before
    // saving isn't safe: two requests could check at the same moment.
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const code = this.codeGenerator.generate();
        return await this.linkModel.create({ code, url });
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;
      }
    }
    throw new Error(`No free code after ${MAX_ATTEMPTS} attempts`);
  }

  async findByCode(code: string): Promise<Link | null> {
    return this.linkModel.findOne({ code });
  }
}

function isDuplicateKey(error: unknown): boolean {
  return (
    error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY
  );
}
