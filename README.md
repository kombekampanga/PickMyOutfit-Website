# PickMyOutfit-Website

![Kombe's Wardrobe](docs/screenshot.webp)

Online / web version of my Pick My Outfit app so I can access it anywhereeeeee

Check it out here: https://pickmyoutfit-website-frontend.onrender.com/

Hello! I'm Kombe, I'm a software engineer and two things are true about me:
1. Clueless is one of my favourite movies
2. I constantly complain that I hate all my clothes and turn my room hellish trying to find an outfit 

So, inspired by Cher's virtual closet in the movie, I started creating this: Kombe's Virtual Wardrobe! 
Here I can upload photos of all my clothes and generate outfits - visualising them so I can make the most of my wardrobe + so I don't make my room a mess every morning.

This started as a personal project in university and has evolved as I do in my engineering career.
(You can see my other repos - initially this used Python, evolved to React and TypeScript).

It was initially only running locally but I have since deployed it to the web so I can access it anywhere! 
I'm still working on adding features and getting the backend stored in a database so I can make changes from anywhere but hey I'm also working full time so girls doin her best.

## Features

- **Random Outfit** picks a whole outfit for you, and you can lock the pieces you like
- **Separates / Dress** switch: build an outfit from a top and bottom, or from a dress
- **Weather and Occasion filters** so you only see what suits the day
- **Edit Clothes** window to change the filters each clothing item falls under
- **Appearance** window to change the theme, wallpaper and wardrobe background
- **Stickers**: add stars, letters and the bobble head, drag them around, resize them and remove them again
- Works on a phone as well as a computer!

## Built with

- [React](https://react.dev/) and [Vite](https://vitejs.dev/) (TypeScript) for the frontend
- [React95](https://github.com/react95-io/React95) for the Windows 95 look and feel
- Express (TypeScript) for the backend, which serves the clothing pictures

## Running locally

Install the dependencies first (only needed the first time):

```
npm install
npm install --prefix frontend
npm install --prefix backend
```

To run this application run the following commands from the base `/PickMyOutfit-Website` path

```
npm run backend
```

Then in a separate terminal run

```
npm run frontend
```

The frontend runs on http://localhost:5173 and the backend runs on http://localhost:5000.

## Adding clothes

Put the pictures in `backend/uploads`. The file name says what the piece is and when to wear it:

```
<type><number>,<tag>,<tag>.<extension>
```

For example `top3,warm,cold,work,everyday.jpg` or `dress1,hot,warm,party.png`.

- **Type** is one of `top`, `bottom`, `shoe`, `outerwear`, `bag` or `dress`
- **Tags** are the weather (`hot`, `warm`, `cold`, `windy`, `rainy`) and the occasions (`work`, `dinner`, `party`, `active`, `everyday`, `family`) the piece suits

You can also change the tags from the Edit Clothes window, which renames the file for you.
