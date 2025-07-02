const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');
const gardenersSeed = require('./Data/gardeners.json');
const tipsSeed = require('./GardenTips/gardenTips.json');

app.use(cors());
app.use(express.json());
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
    await client.connect();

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
      const status = req.query.status;
      let filter = {};
      if (status === "public") {
        filter = { availability: "public" };
      }
      const result = await tipsCollection.find(filter).limit(50).toArray();
      res.send(result);
    });

    app.get("/tips/:id", async (req, res) => {
      const id = req.params.id;
      const ObjectId = require("mongodb").ObjectId;
      const tip = await tipsCollection.findOne({ _id: new ObjectId(id) });
      res.send(tip);
    });

    app.patch("/tips/like/:id", async (req, res) => {
      const id = req.params.id;
      const ObjectId = require("mongodb").ObjectId;
      const result = await tipsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { totalLiked: 1 } }
      );
      res.send(result);
    });
    app.post("/tips",async(req,res)=>{
      const tipData = req.body;
      try{
        const result = await tipsCollection.insertOne(tipData)
        res.send(result)
      }
      catch(error){
    console.error(error);
        res.status(500).send({ error: "Failed to insert tip" });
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
