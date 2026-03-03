import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      include: { products: true },
    });
  }

  create(data: { name: string }) {
    return this.prisma.category.create({ data });
  }
}