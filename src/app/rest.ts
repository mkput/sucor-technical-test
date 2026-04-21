import * as Graceful from "$pkg/graceful";
import server from "$server/instance";

export function startRestApp() {
  const app = server.restServer()
  const port = Number(process.env.PORT) || 3150

  const httpServer = app.listen(port)

  Graceful.registerProcessForShutdown("rest-server", () => {
    httpServer.close()
  })
}
