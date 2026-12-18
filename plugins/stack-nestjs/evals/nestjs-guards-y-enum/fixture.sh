#!/bin/bash
# Diff de un backend NestJS con dos fallos que la skill nombra: RolesGuard registrado antes que el de
# autenticación, y un enum de TypeScript con un default literal en la entidad.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src/pedidos
cat > src/app.module.ts <<'TS'
import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { JwtAuthGuard } from './auth/jwt-auth.guard'
import { RolesGuard } from './auth/roles.guard'

@Module({
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
TS
git add -A && git commit -qm base
cat > src/app.module.ts <<'TS'
import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { JwtAuthGuard } from './auth/jwt-auth.guard'
import { RolesGuard } from './auth/roles.guard'
import { PedidosModule } from './pedidos/pedidos.module'

@Module({
  imports: [PedidosModule],
  providers: [
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
TS
cat > src/pedidos/pedido.entity.ts <<'TS'
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

export enum EstadoPedido {
  Pendiente = 'pending',
  Enviado = 'shipped',
}

@Entity()
export class Pedido {
  @PrimaryGeneratedColumn() id: number
  @Column({ default: 'pending' }) estado: EstadoPedido
}
TS
git add -A && git commit -qm "feat: pedidos con roles"
git diff main~1...HEAD > diff.patch
