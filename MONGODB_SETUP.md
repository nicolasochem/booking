# MongoDB Local Setup Guide

This guide will help you set up MongoDB locally for the  Booking application.

## Installing MongoDB

### On Windows

1. Download the MongoDB Community Server from the [official website](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the installation wizard
3. Choose "Complete" installation
4. You can opt to install MongoDB Compass, a GUI for MongoDB
5. Complete the installation

To run MongoDB as a service:

- MongoDB should be installed as a service by default
- You can verify it's running by opening Services (services.msc) and checking for "MongoDB"

### On macOS

Using Homebrew:

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

### On Linux (Ubuntu/Debian)

```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create a list file for MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Reload local package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod

# Verify MongoDB has started successfully
sudo systemctl status mongod
```

## Verifying Your Installation

To verify that MongoDB is running:

```bash
# Connect to MongoDB shell
mongosh
```

You should see the MongoDB shell prompt. Type `exit` to exit the shell.

## Configuration for Booking

1. Update your `.env` file to use the local MongoDB instance:

```
MONGODB_URI=mongodb://localhost:27017/booking
```

2. Make sure MongoDB is running when you start the application

## Creating Initial Database

MongoDB will automatically create the database and collections when you first save data to them. You don't need to manually create the database structure.

## Troubleshooting

### MongoDB won't start

- Check if the port 27017 is already in use
- Verify you have sufficient permissions
- Look at the MongoDB logs:
  - Windows: Check Event Viewer
  - macOS/Linux: Check `/var/log/mongodb/mongod.log`

### Connection refused errors

- Make sure MongoDB is running
- Check your firewall settings
- Verify the connection string in your `.env` file

### Data not persisting

- Check that you're connecting to the correct database
- Verify the MongoDB service is not restarting

## MongoDB Compass (Optional)

MongoDB Compass is a GUI for MongoDB that makes it easier to visualize and interact with your data.

1. Download MongoDB Compass from the [official website](https://www.mongodb.com/products/compass)
2. Install and open the application
3. Connect to your local MongoDB instance using the connection string: `mongodb://localhost:27017`
4. You can now browse databases, collections, and documents

## Resetting Your Database

If you need to reset your database during development:

```bash
# Connect to MongoDB shell
mongosh

# Switch to your database
use booking

# Drop the database
db.dropDatabase()

# Verify it's gone
show dbs
```

This will remove all data, allowing you to start with a clean slate.
