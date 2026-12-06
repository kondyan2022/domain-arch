import {
  ProductFilters,
  ProductRepository,
} from '../../application/ports/product.repository.port';
import { ProductId } from '../../domain/value-objects/product-id.vo';
import { Product } from '../../domain/entities/product.entity';
import { Sku } from '../../domain/value-objects/sku.vo';
import { Collection, Db, Filter } from 'mongodb';
import { Inject } from '@nestjs/common';
import { MONGO_DB } from '../../../shared/infrastructure/database/mongodb/mongo.provider';
import { Money } from '../../../shared/domain/value-objects/money.vo';

interface ProductDocument {
  _id: string;
  name: string;
  description: string;
  sku: string;
  priceAmount: number;
  priceCurrency: string;
  stock: number;
  isActive: boolean;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

export class MongoProductRepository implements ProductRepository {
  private readonly collection: Collection<ProductDocument>;

  constructor(@Inject(MONGO_DB) private readonly db: Db) {
    this.collection = this.db.collection<ProductDocument>('products');
  }

  async save(product: Product): Promise<void> {
    const doc = MongoProductRepository.toPersistence(product);

    await this.collection.updateOne(
      { _id: doc._id },
      { $set: doc },
      { upsert: true },
    );
  }

  async findBySku(sku: Sku): Promise<Product | null> {
    const doc = await this.collection.findOne({ sku: sku.getValue() });

    if (!doc) {
      return null;
    }

    return MongoProductRepository.toDomain(doc);
  }

  async findById(id: ProductId): Promise<Product | null> {
    const doc = await this.collection.findOne({ _id: id.getValue() });

    if (!doc) {
      return null;
    }

    return MongoProductRepository.toDomain(doc);
  }

  async findByName(name: string): Promise<Product | null> {
    const doc = await this.collection.findOne({ name });

    if (!doc) {
      return null;
    }

    return MongoProductRepository.toDomain(doc);
  }

  async findAll(filters: ProductFilters): Promise<Product[]> {
    const query: Filter<ProductDocument> = {};

    if (filters?.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) {
      const priceRange: { $gte?: number; $lte?: number } = {};

      if (filters?.minPrice !== undefined) {
        priceRange.$gte = Math.round(filters.minPrice * 100);
      }
      if (filters?.maxPrice !== undefined) {
        priceRange.$lte = Math.round(filters.maxPrice * 100);
      }

      query.priceAmount = priceRange;
    }

    const docs = await this.collection.find(query).toArray();

    return docs.map(MongoProductRepository.toDomain);
  }

  async delete(id: ProductId): Promise<void> {
    await this.collection.deleteOne({ _id: id.getValue() });
  }

  private static toPersistence(product: Product): ProductDocument {
    return {
      _id: product.id.getValue(),
      name: product.name,
      description: product.description,
      sku: product.sku.getValue(),
      priceAmount: product.price.toCents(),
      priceCurrency: product.price.getCurrency(),
      stock: product.stock,
      isActive: product.isActive,
      lowStockThreshold: product.lowStockThreshold,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private static toDomain(doc: ProductDocument): Product {
    return Product.reconstitute({
      id: new ProductId(doc._id),
      name: doc.name,
      description: doc.description,
      sku: Sku.create(doc.sku),
      price: Money.create(doc.priceAmount / 100, doc.priceCurrency),
      stock: doc.stock,
      isActive: doc.isActive,
      lowStockThreshold: doc.lowStockThreshold ?? 5,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}
