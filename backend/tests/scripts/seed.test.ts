import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';
import { seedDatabase } from '../../src/scripts/seed.js';

describe('seedDatabase', () => {
  it('creates a rerunnable admin, user, and varied event catalogue', async () => {
    const input = {
      admin: {
        email: 'seed-admin@example.com',
        name: 'Seed Admin',
        password: 'SeedAdminPassword123!',
      },
      user: {
        email: 'seed-user@example.com',
        name: 'Seed User',
        password: 'SeedUserPassword123!',
      },
      now: new Date('2026-12-12T00:00:00.000Z'),
    };

    await seedDatabase(input);
    await seedDatabase(input);

    await expect(UserModel.countDocuments().exec()).resolves.toBe(2);
    await expect(
      UserModel.findOne({ email: input.admin.email }).lean().exec(),
    ).resolves.toMatchObject({
      role: 'ADMIN',
    });
    await expect(
      UserModel.findOne({ email: input.user.email }).lean().exec(),
    ).resolves.toMatchObject({
      role: 'USER',
    });
    await expect(EventModel.countDocuments().exec()).resolves.toBe(12);
    await expect(EventModel.countDocuments({ startsAt: { $lt: input.now } }).exec()).resolves.toBe(
      1,
    );
    await expect(EventModel.countDocuments({ seatsAvailable: 0 }).exec()).resolves.toBe(1);
    await expect(EventModel.distinct('category').exec()).resolves.toEqual(
      expect.arrayContaining(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']),
    );
  });
});
