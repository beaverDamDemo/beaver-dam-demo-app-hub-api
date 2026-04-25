import {
  Controller,
  Get,
  // Post,
  // Delete,
  // Put,
  // Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { DemoPortalTodosService } from './demo-portal-todos.service';
// import { CreateTodoDto } from '../dto/create-todo.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { GetUser } from '../../auth/decorators/get-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('demo-portal/todos')
@UseGuards(JwtAuthGuard)
export class DemoPortalTodosController {
  constructor(private service: DemoPortalTodosService) {}

  @Get()
  findAll(@GetUser('sub') userId: number) {
    return this.service.findAll(userId);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string, @GetUser('sub') userId: number) {
  //   return this.service.findOne(Number(id), userId);
  // }

  // @Post()
  // create(@Body() dto: CreateTodoDto, @GetUser('sub') userId: number) {
  //   return this.service.create(dto, userId);
  // }

  // @Put(':id/completed')
  // toggleCompleted(@Param('id') id: string, @GetUser('sub') userId: number) {
  //   return this.service.toggleCompleted(Number(id), userId);
  // }

  // @Delete(':id')
  // delete(@Param('id') id: string, @GetUser('sub') userId: number) {
  //   return this.service.delete(Number(id), userId);
  // }
}
