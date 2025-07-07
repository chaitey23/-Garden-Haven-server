const cors = require('cors');
const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const gardenersSeed = require('./Data/gardeners.json');
const tipsSeed = require('./GardenTips/gardenTips.json');
app.use(express.json());
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PATCH", "DELETE" ,"PUT","OPTIONS"],
}));


app.use('/assets', express.static('assets'));

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.pkaqrby.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();

    const gardenersCollection = client.db("gardenHavenDB").collection('gardeners');
    const tipsCollection = client.db("gardenHavenDB").collection("tips");

    app.get('/seed-gardeners', async (req, res) => {
      const count = await gardenersCollection.estimatedDocumentCount();
      if (count > 0) return res.send({ message: 'Already seeded' });

      const result = await gardenersCollection.insertMany(gardenersSeed);
      res.send(result);
    });

    app.get('/gardeners', async (req, res) => {
      const activeGardeners = await gardenersCollection.find({ status: 'active' }).limit(6).toArray();
      console.log("Active Gardeners", activeGardeners);
      res.send(activeGardeners);
    });

    app.get("/exploreGardeners", async (req, res) => {
      const allGardeners = await gardenersCollection.find({}).toArray();
      res.send(allGardeners);
    });

    app.get('/seed-tips', async (req, res) => {
      const count = await tipsCollection.estimatedDocumentCount();
      if (count > 0) return res.send({ message: "Tips already seeded", count });
      const result = await tipsCollection.insertMany(tipsSeed);
      res.send(result);
    });

    app.get("/tips", async (req, res) => {
      const { status, email } = req.query;
      const filter = {};
      if (status === "public") {
        filter.availability = "public"
      }
      if (email) {
        filter.userEmail = email;
      }
      try {
        const result = await tipsCollection.find(filter).limit(50).toArray();
        res.send(result);
      }
      catch (err) {
        console.error(err);
        res.status(500).send({ error: "Failed to fetch tips" });
      }
    });

    app.get("/tips/:id", async (req, res) => {
      const id = req.params.id;
      // const ObjectId = require("mongodb").ObjectId;
      const tip = await tipsCollection.findOne({ _id: new ObjectId(id) });
      res.send(tip);
    });

    app.put("/tips/like/:id", async (req, res) => {
      const id = req.params.id;
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ error: "Invalid ID" });
      }
      const result = await tipsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { totalLiked: 1 } }
      
      );
      res.send(result);
    });
    app.put("/tips/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const result = await tipsCollection.updateOne({
        _id: new ObjectId(id)
      },
        { $set: updatedData });
      res.send(result)
    })
    app.post("/tips", async (req, res) => {
      const tipData = {
        ...req.body,
        totalLiked: 0,
      }
      try {
        const result = await tipsCollection.insertOne(tipData)
        res.send(result)
      }
      catch (error) {
        console.error(error);
        res.status(500).send({ error: "Failed to insert tip" });
      }
    })
    app.delete("/tips/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await tipsCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
          return res.status(404).send({ message: "Tip Not Found" })
        }
        res.send({ message: 'Tip deleted successfully' })
      }
      catch (error) {
        res.status(500).send({ message: 'failed to delete tip' })
      }
    })
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Gardening Community & Resource Hub Server is Live!');
});
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
