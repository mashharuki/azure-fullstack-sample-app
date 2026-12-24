import { CosmosClient } from "@azure/cosmos";
import { describeTodoApi } from "@todo/api/testing";
import { createCosmosRepository } from "../src/cosmos-repository";

// エミュレータの接続情報があるときだけ実行する
const { COSMOS_EMULATOR_ENDPOINT: endpoint, COSMOS_EMULATOR_KEY: key } = process.env;

describeTodoApi({
  name: "cosmos emulator",
  skip: !endpoint || !key,
  async createRepository() {
    const client = new CosmosClient({ endpoint, key });
    const { database } = await client.databases.createIfNotExists({ id: "todo-test" });
    const { container } = await database.containers.create({
      id: crypto.randomUUID(),
      partitionKey: { paths: ["/id"] },
    });
    return createCosmosRepository(container);
  },
});
