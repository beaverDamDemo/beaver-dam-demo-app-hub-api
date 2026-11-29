import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { CreateTodoDto } from '../dto/create-todo.dto';
import { UpdateTodoDto } from '../dto/update-todo.dto';
import { DemoPortalTodo } from '@prisma/client';

@Injectable()
export class DemoPortalTodosService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number): Promise<DemoPortalTodo[]> {
    return this.prisma.demoPortalTodo.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const todo = await this.prisma.demoPortalTodo.findFirst({
      where: { id, userId },
    });

    if (!todo) throw new NotFoundException('Todo not found');
    return todo;
  }

  async create(dto: CreateTodoDto, userId: number) {
    return this.prisma.demoPortalTodo.create({
      data: {
        name: dto.name,
        description: dto.description,
        completed: dto.completed ?? false,
        user: {
          connect: { id: userId },
        },
      },
    });
  }

  async update(id: number, dto: UpdateTodoDto, userId: number) {
    await this.findOne(id, userId);

    return this.prisma.demoPortalTodo.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        completed: dto.completed,
      },
    });
  }

  async toggleCompleted(id: number, userId: number) {
    const todo = await this.findOne(id, userId);

    return this.prisma.demoPortalTodo.update({
      where: { id },
      data: { completed: !todo.completed },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);

    return this.prisma.demoPortalTodo.delete({
      where: { id },
    });
  }
}
