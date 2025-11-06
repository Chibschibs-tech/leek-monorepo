import { Controller, Get } from "@nestjs/common";

@Controller("config")
export class ConfigController {
  @Get()
  getConfig() {
    return {
      name: "Leek",
      domain: "leek.ma",
      currency: "MAD",
      features: { cod: true, promos: true },
      colors: { primary: "#3F7952", orange: "#FF8A3D" },
    };
  }
}
