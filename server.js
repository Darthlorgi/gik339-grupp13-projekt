const express = require("express");
const Database = require("better-sqlite3");

const server = express();
const db = new Database("aliens.db");
