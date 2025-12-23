import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Configuraciones
import { databaseConfig, jwtConfig, googleOAuthConfig } from './config';

// Módulos
import { AuthModule } from './modules/auth';
import { UsersModule } from './modules/users';
import { CoursesModule } from './modules/courses';
import { OrdersModule } from './modules/orders';
import { PublicModule } from './modules/public';
import { TeacherDashboardModule } from './modules/teacher-dashboard';
import { AdminModule } from './modules/admin';

@Module({
  imports: [
    // Configuración global
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig, googleOAuthConfig],
      envFilePath: '.env',
    }),

    // Base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get('database.synchronize'),
        logging: configService.get('database.logging'),
      }),
      inject: [ConfigService],
    }),

    // Módulos de la aplicación
    AuthModule,
    UsersModule,
    CoursesModule,
    OrdersModule,
    PublicModule,
    TeacherDashboardModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
