const replicaSetConfig = {
  _id: 'rs0',
  members: [{ _id: 0, host: 'localhost:27017' }],
};

try {
  rs.status();
} catch (error) {
  if (error.codeName === 'NotYetInitialized') {
    rs.initiate(replicaSetConfig);
  } else {
    throw error;
  }
}
