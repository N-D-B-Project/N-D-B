import { NestFactory } from "@nestjs/core";
import { NDBModule } from "#src/modules/core/NDB.module.js";
import { NodeHandler } from "./node-handler.js";

async function bootstrap() {
	NodeHandler();
	const app = await NestFactory.createApplicationContext(NDBModule);

	app.enableShutdownHooks();
}

bootstrap();
