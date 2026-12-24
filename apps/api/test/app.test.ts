import { createMemoryRepository } from "../src/repositories/memory";
import { describeTodoApi } from "./todo-api.suite";

describeTodoApi({ name: "memory", createRepository: createMemoryRepository });
