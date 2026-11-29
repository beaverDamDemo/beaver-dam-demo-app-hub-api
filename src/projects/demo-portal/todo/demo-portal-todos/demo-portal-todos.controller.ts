import {
  Controller,
  Get,
  Post,
  Delete,
  Put,
  Patch,
  Param,
  Body,
  UseGuards,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { DemoPortalTodosService } from './demo-portal-todos.service';
import { CreateTodoDto } from '../dto/create-todo.dto';
import { UpdateTodoDto } from '../dto/update-todo.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { GetUser } from '../../auth/decorators/get-user.decorator';

@Controller('demo-portal/todos')
@UseGuards(JwtAuthGuard)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class DemoPortalTodosController {
  constructor(private service: DemoPortalTodosService) {}

  @Get()
  findAll(@GetUser('sub') userId: number) {
    return this.service.findAll(userId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetUser('sub') userId: number,
  ) {
    return this.service.findOne(id, userId);
  }

  @Post()
  create(@Body() dto: CreateTodoDto, @GetUser('sub') userId: number) {
    return this.service.create(dto, userId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTodoDto,
    @GetUser('sub') userId: number,
  ) {
    return this.service.update(id, dto, userId);
  }

  @Put(':id/completed')
  toggleCompleted(
    @Param('id', ParseIntPipe) id: number,
    @GetUser('sub') userId: number,
  ) {
    return this.service.toggleCompleted(id, userId);
  }

  @Delete(':id')
  delete(
    @Param('id', ParseIntPipe) id: number,
    @GetUser('sub') userId: number,
  ) {
    return this.service.delete(id, userId);
  }
}
