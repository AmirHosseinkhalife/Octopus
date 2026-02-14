import { MongooseModuleOptions } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
  configService: ConfigService,
): MongooseModuleOptions => {
  const host = configService.get<string>('MONGO_HOST', 'localhost');
  const port = configService.get<string>('MONGO_PORT', '27017');
  const username = configService.get<string>('MONGO_USERNAME', '');
  const password = configService.get<string>('MONGO_PASSWORD', '');
  const database = configService.get<string>('MONGO_DATABASE', 'octopus');
  const authSource = configService.get<string>('MONGO_AUTH_SOURCE', '');

  // Build connection URI
  let uri: string;
  if (username && password) {
    // با authentication
    const authSourceParam = authSource ? `?authSource=${authSource}` : '';
    uri = `mongodb://${username}:${encodeURIComponent(password)}@${host}:${port}/${database}${authSourceParam}`;
  } else {
    // بدون authentication (local development)
    uri = `mongodb://${host}:${port}/${database}`;
  }

  return {
    uri,
    retryWrites: true,
    w: 'majority',
  };
};
