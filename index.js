require("dotenv").config();
const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder,
  EmbedBuilder, PermissionFlagsBits
} = require("discord.js");
const menu = require("./menu");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID, STAFF_ROLE_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error("Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID in environment.");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const orders = new Map();
let nextOrder = 1;

const commands = [
  new SlashCommandBuilder().setName("menu").setDescription("Show the Jade Chai Wala menu"),
  new SlashCommandBuilder().setName("order").setDescription("Place an order")
    .addStringOption(o => o.setName("item").setDescription("Menu item").setRequired(true)
      .addChoices(...menu.map((m, i) => ({ name: m.name, value: String(i) }))))
    .addIntegerOption(o => o.setName("quantity").setDescription("Quantity").setRequired(true).setMinValue(1).setMaxValue(10)),
  new SlashCommandBuilder().setName("receipt").setDescription("Show your latest receipt"),
  new SlashCommandBuilder().setName("status").setDescription("Track an order")
    .addIntegerOption(o => o.setName("order_number").setDescription("Order number").setRequired(true)),
  new SlashCommandBuilder().setName("orders").setDescription("View active orders (staff only)")
];

const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);
async function registerCommands() {
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
    body: commands.map(c => c.toJSON())
  });
  console.log("Slash commands registered.");
}

function isStaff(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
    (STAFF_ROLE_ID && interaction.member?.roles?.cache?.has(STAFF_ROLE_ID));
}
function money(n) { return `Rs. ${n}`; }

client.once("ready", () => console.log(`Logged in as ${client.user.tag}`));

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === "menu") {
      const embed = new EmbedBuilder().setTitle("☕ Jade Chai Wala Menu")
        .setColor(0x8B1E2D)
        .setDescription(menu.map(m => `**${m.category} — ${m.name}**\\n${m.price > 0 ? money(m.price) : "Price coming soon"}`).join("\\n\\n"))
        .setFooter({ text: "Sip. Order. Enjoy!" });
      return interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === "order") {
      const item = menu[Number(interaction.options.getString("item"))];
      const quantity = interaction.options.getInteger("quantity");
      if (!item || item.price <= 0) {
        return interaction.reply({ content: "This item's price has not been set yet. Please check back soon.", ephemeral: true });
      }
      const number = nextOrder++;
      const order = { number, userId: interaction.user.id, item, quantity, createdAt: Date.now(), status: "Preparing" };
      orders.set(number, order);
      await interaction.reply({ content: `☕ Order #${number} received!\\n${quantity} × ${item.name}\\nTotal: ${money(item.price * quantity)}\\nStatus: Preparing` });
      let stepIndex = 0;
      const sendStep = async () => {
        if (stepIndex < item.steps.length) {
          await interaction.followUp({ content: `Order #${number}: ${item.steps[stepIndex]}` }).catch(() => {});
          stepIndex++;
          setTimeout(sendStep, Math.max(10000, Math.floor(item.seconds * 1000 / item.steps.length)));
        } else {
          order.status = "Ready";
          await interaction.followUp({ content: `✅ Order #${number} is ready, <@${order.userId}>! Enjoy!` }).catch(() => {});
        }
      };
      setTimeout(sendStep, 1000);
      return;
    }

    if (interaction.commandName === "receipt") {
      const latest = [...orders.values()].filter(o => o.userId === interaction.user.id).sort((a,b) => b.number-a.number)[0];
      if (!latest) return interaction.reply({ content: "You haven't placed an order yet.", ephemeral: true });
      return interaction.reply({ content: `🧾 **Receipt — Order #${latest.number}**\\n${latest.quantity} × ${latest.item.name}\\nTotal: ${money(latest.quantity * latest.item.price)}\\nStatus: ${latest.status}`, ephemeral: true });
    }

    if (interaction.commandName === "status") {
      const number = interaction.options.getInteger("order_number");
      const order = orders.get(number);
      if (!order || (order.userId !== interaction.user.id && !isStaff(interaction))) {
        return interaction.reply({ content: "Order not found or you don't have permission to view it.", ephemeral: true });
      }
      return interaction.reply({ content: `Order #${number}: **${order.status}**`, ephemeral: true });
    }

    if (interaction.commandName === "orders") {
      if (!isStaff(interaction)) return interaction.reply({ content: "Staff only.", ephemeral: true });
      const active = [...orders.values()].filter(o => o.status !== "Ready");
      return interaction.reply({ content: active.length ? active.map(o => `#${o.number} — ${o.quantity} × ${o.item.name} — <@${o.userId}>`).join("\\n") : "No active orders.", ephemeral: true });
    }
  } catch (err) {
    console.error(err);
    const message = "Something went wrong. Please try again.";
    if (interaction.replied || interaction.deferred) await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
  }
});

registerCommands().then(() => client.login(DISCORD_TOKEN)).catch(err => {
  console.error("Startup failed:", err);
  process.exit(1);
});