This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Run the app against a local Supabase stack with demo data. You need Node.js 20.9 or later and Docker.

```bash
npm ci
npx supabase@2 start   # applies the migrations, then seeds the demo user, wardrobe and pictures
npx supabase@2 status -o env | sed -n -e 's/^API_URL=/NEXT_PUBLIC_SUPABASE_URL=/p' -e 's/^ANON_KEY=/NEXT_PUBLIC_SUPABASE_ANON_KEY=/p' > .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in as `demo@example.com` with the password `wardrobe-demo`.
The demo outfit log always ends yesterday. `npx supabase@2 db reset` restores the demo data and `npx supabase@2 stop` shuts the stack down.
The seed pictures in `supabase/seed/` are original drawings made for this project.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
