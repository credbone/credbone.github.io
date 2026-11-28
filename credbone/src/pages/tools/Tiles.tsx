import React from "react";

export interface SVGTile {
  id: string;
  name: string;
  /** Applied by whatever draws the tile, so previews can boost it */
  opacity: number;
  content: () => React.JSX.Element;
}

// export const SVG_TILES: SVGTile[] = [
//   {
//     id: "tile1",
//     name: "Circle",
//     content: () => (
//       <g opacity="0.15">
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M12 7H11V11H7V12H11V16H12V12H16V11H12V7Z"
//           fill="currentColor"
//         />
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M12 31H11V35H7V36H11V40H12V36H16V35H12V31Z"
//           fill="currentColor"
//         />
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M36 7H35V11H31V12H35V16H36V12H40V11H36V7Z"
//           fill="currentColor"
//         />
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M36 31H35V35H31V36H35V40H36V36H40V35H36V31Z"
//           fill="currentColor"
//         />
//       </g>
//     ),
//   },
//   {
//     id: "tile2",
//     name: "Square",
//     content: () => (
//       <g opacity="0.1">
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M-0.64647 24.3536L24.3535 -0.646439L23.6464 -1.35355L-1.35358 23.6465L-0.64647 24.3536ZM-0.64647 48.3536L48.3535 -0.646439L47.6464 -1.35355L-1.35358 47.6465L-0.64647 48.3536ZM49.3535 22.3535L22.3535 49.3535L21.6464 48.6464L48.6464 21.6464L49.3535 22.3535ZM46.3535 49.3536L49.3535 46.3536L48.6464 45.6465L45.6464 48.6465L46.3535 49.3536Z"
//           fill="currentColor"
//         ></path>
//       </g>
//     ),
//   },
//   {
//     id: "tile3",
//     name: "Triangle",
//     content: () => (
//       <g opacity="0.25">
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M24 43L24 44L23 44L23 43L24 43ZM24 39L24 40L23 40L23 39L24 39ZM24 35L24 36L23 36L23 35L24 35ZM24 31L24 32L23 32L23 31L24 31ZM24 27L24 28L23 28L23 27L24 27ZM24 23L24 24L23 24L23 23L24 23ZM24 19L24 20L23 20L23 19L24 19ZM24 15L24 16L23 16L23 15L24 15ZM24 11L24 12L23 12L23 11L24 11ZM24 7L24 8L23 8L23 7L24 7ZM24 3L24 4L23 4L23 3L24 3Z"
//           fill="currentColor"
//         ></path>
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M48 43L48 44L47 44L47 43L48 43ZM48 39L48 40L47 40L47 39L48 39ZM48 35L48 36L47 36L47 35L48 35ZM48 31L48 32L47 32L47 31L48 31ZM48 27L48 28L47 28L47 27L48 27ZM48 23L48 24L47 24L47 23L48 23ZM48 19L48 20L47 20L47 19L48 19ZM48 15L48 16L47 16L47 15L48 15ZM48 11L48 12L47 12L47 11L48 11ZM48 7L48 8L47 8L47 7L48 7ZM48 3L48 4L47 4L47 3L48 3Z"
//           fill="currentColor"
//         ></path>
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M43 23L44 23L44 24L43 24L43 23ZM39 23L40 23L40 24L39 24L39 23ZM35 23L36 23L36 24L35 24L35 23ZM31 23L32 23L32 24L31 24L31 23ZM27 23L28 23L28 24L27 24L27 23ZM19 23L20 23L20 24L19 24L19 23ZM15 23L16 23L16 24L15 24L15 23ZM11 23L12 23L12 24L11 24L11 23ZM7 23L8 23L8 24L7 24L7 23ZM3 23L4 23L4 24L3 24L3 23Z"
//           fill="currentColor"
//         ></path>
//         <path
//           fillRule="evenodd"
//           clipRule="evenodd"
//           d="M47 47L48 47L48 48L47 48L47 47ZM43 47L44 47L44 48L43 48L43 47ZM39 47L40 47L40 48L39 48L39 47ZM35 47L36 47L36 48L35 48L35 47ZM31 47L32 47L32 48L31 48L31 47ZM27 47L28 47L28 48L27 48L27 47ZM23 47L24 47L24 48L23 48L23 47ZM19 47L20 47L20 48L19 48L19 47ZM15 47L16 47L16 48L15 48L15 47ZM11 47L12 47L12 48L11 48L11 47ZM7 47L8 47L8 48L7 48L7 47ZM3 47L4 47L4 48L3 48L3 47Z"
//           fill="currentColor"
//         ></path>
//       </g>
//     ),
//   },
//   {
//     id: "tile4",
//     name: "Chessboard",
//     content: () => (
//       <g opacity="0.035">
//         <rect width="12" height="12" fill="currentColor"></rect>
//         <rect x="24" y="24" width="12" height="12" fill="currentColor"></rect>
//         <rect x="12" y="36" width="12" height="12" fill="currentColor"></rect>
//         <rect x="12" y="12" width="12" height="12" fill="currentColor"></rect>
//         <rect x="36" y="12" width="12" height="12" fill="currentColor"></rect>
//         <rect y="24" width="12" height="12" fill="currentColor"></rect>
//         <rect x="24" width="12" height="12" fill="currentColor"></rect>
//         <rect x="36" y="36" width="12" height="12" fill="currentColor"></rect>
//       </g>
//     ),
//   },


//     {
//     id: "tile6",
//     name: "Chessboard",
//     content: () => (
//       <g opacity="0.035">
//         <rect width="24" height="24" fill="currentColor"></rect>
//         <rect x="24" y="24" width="24" height="24" fill="currentColor"></rect>
//       </g>
//     ),
//   },

//   {
//     id: "tile5",
//     name: "Dots",
//     content: () => (
//       <g opacity="0.25">
//         <path
//           fill-rule="evenodd"
//           clip-rule="evenodd"
//           d="M12 11H11V12H12V11ZM12 23H11V24H12V23ZM11 35H12V36H11V35ZM12 47H11V48H12V47ZM23 11H24V12H23V11ZM24 23H23V24H24V23ZM23 35H24V36H23V35ZM24 47H23V48H24V47ZM35 11H36V12H35V11ZM36 23H35V24H36V23ZM35 35H36V36H35V35ZM36 47H35V48H36V47ZM47 11H48V12H47V11ZM48 23H47V24H48V23ZM47 35H48V36H47V35ZM48 47H47V48H48V47Z"
//           fill="currentColor"
//         ></path>
//       </g>
//     ),
//   },



//   // Add more tiles here following the same structure
//   // {
//   //   id: 'tile4',
//   //   name: 'Your Tile Name',
//   //   content: () => <circle cx="24" cy="24" r="10" fill="purple" />
//   // },
// ];



export const SVG_TILES: SVGTile[] = [
  {
    id: 'cols',
    name: 'Columns',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M23.5 0V48" stroke="currentColor"></path>
        <path d="M11.5 0V48" stroke="currentColor"></path>
        <path d="M47.5 0V48" stroke="currentColor"></path>
        <path d="M35.5 0V48" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-2',
    name: 'Columns 2',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M23.5 0V48" stroke="currentColor"></path>
        <path d="M47.5 0V48" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-3',
    name: 'Columns 3',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M47.5 0V48" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows',
    name: 'Rows',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M48 23.5L0 23.5" stroke="currentColor"></path>
        <path d="M48 11.5L0 11.5" stroke="currentColor"></path>
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
        <path d="M48 35.5001L0 35.5001" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-2',
    name: 'Rows 2',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M48 23.5L0 23.5" stroke="currentColor"></path>
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-3',
    name: 'Rows 3',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid',
    name: 'Grid',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M23.5 0V48" stroke="currentColor"></path>
        <path d="M11.5 0V48" stroke="currentColor"></path>
        <path d="M47.5 0V48" stroke="currentColor"></path>
        <path d="M35.5 0V48" stroke="currentColor"></path>
        <path d="M48 23.5L0 23.5" stroke="currentColor"></path>
        <path d="M48 11.5L0 11.5" stroke="currentColor"></path>
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
        <path d="M48 35.5001L0 35.5001" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-2',
    name: 'Grid 2',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M48 23.5L0 23.5" stroke="currentColor"></path>
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
        <path d="M23.5 0V48" stroke="currentColor"></path>
        <path d="M47.5 0V48" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-3',
    name: 'Grid 3',
    opacity: 0.1,
    content: () => (
      <g fill="none">
        <path d="M48 47.5001L0 47.5001" stroke="currentColor"></path>
        <path d="M47.5 0V48" stroke="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-dashed',
    name: 'Columns Dashed',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 46L47 46L47 43L48 43ZM48 37L48 40L47 40L47 37L48 37ZM48 31L48 34L47 34L47 31L48 31ZM48 25L48 28L47 28L47 25L48 25ZM48 19L48 22L47 22L47 19L48 19ZM48 13L48 16L47 16L47 13L48 13ZM48 7L48 10L47 10L47 7L48 7ZM48 1L48 4L47 4L47 1L48 1Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 43L24 46L23 46L23 43L24 43ZM24 37L24 40L23 40L23 37L24 37ZM24 31L24 34L23 34L23 31L24 31ZM24 25L24 28L23 28L23 25L24 25ZM24 19L24 22L23 22L23 19L24 19ZM24 13L24 16L23 16L23 13L24 13ZM24 7L24 10L23 10L23 7L24 7ZM24 1L24 4L23 4L23 1L24 1Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-dashed-2',
    name: 'Columns Dashed 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 46L47 46L47 43L48 43ZM48 37L48 40L47 40L47 37L48 37ZM48 31L48 34L47 34L47 31L48 31ZM48 25L48 28L47 28L47 25L48 25ZM48 19L48 22L47 22L47 19L48 19ZM48 13L48 16L47 16L47 13L48 13ZM48 7L48 10L47 10L47 7L48 7ZM48 1L48 4L47 4L47 1L48 1Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-dashed',
    name: 'Rows Dashed',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 47L46 47L46 48L43 48L43 47ZM37 47L40 47L40 48L37 48L37 47ZM31 47L34 47L34 48L31 48L31 47ZM25 47L28 47L28 48L25 48L25 47ZM19 47L22 47L22 48L19 48L19 47ZM13 47L16 47L16 48L13 48L13 47ZM7 47L10 47L10 48L7 48L7 47ZM1 47L4 47L4 48L1 48L1 47Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 23L46 23L46 24L43 24L43 23ZM37 23L40 23L40 24L37 24L37 23ZM31 23L34 23L34 24L31 24L31 23ZM25 23L28 23L28 24L25 24L25 23ZM19 23L22 23L22 24L19 24L19 23ZM13 23L16 23L16 24L13 24L13 23ZM7 23L10 23L10 24L7 24L7 23ZM1 23L4 23L4 24L1 24L1 23Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-dashed-2',
    name: 'Rows Dashed 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 47L46 47L46 48L43 48L43 47ZM37 47L40 47L40 48L37 48L37 47ZM31 47L34 47L34 48L31 48L31 47ZM25 47L28 47L28 48L25 48L25 47ZM19 47L22 47L22 48L19 48L19 47ZM13 47L16 47L16 48L13 48L13 47ZM7 47L10 47L10 48L7 48L7 47ZM1 47L4 47L4 48L1 48L1 47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-dashed',
    name: 'Grid Dashed',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 23L46 23L46 24L43 24L43 23ZM37 23L40 23L40 24L37 24L37 23ZM31 23L34 23L34 24L31 24L31 23ZM25 23L28 23L28 24L25 24L25 23ZM19 23L22 23L22 24L19 24L19 23ZM13 23L16 23L16 24L13 24L13 23ZM7 23L10 23L10 24L7 24L7 23ZM1 23L4 23L4 24L1 24L1 23Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 47L46 47L46 48L43 48L43 47ZM37 47L40 47L40 48L37 48L37 47ZM31 47L34 47L34 48L31 48L31 47ZM25 47L28 47L28 48L25 48L25 47ZM19 47L22 47L22 48L19 48L19 47ZM13 47L16 47L16 48L13 48L13 47ZM7 47L10 47L10 48L7 48L7 47ZM1 47L4 47L4 48L1 48L1 47Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 43L24 46L23 46L23 43L24 43ZM24 37L24 40L23 40L23 37L24 37ZM24 31L24 34L23 34L23 31L24 31ZM24 25L24 28L23 28L23 25L24 25ZM24 19L24 22L23 22L23 19L24 19ZM24 13L24 16L23 16L23 13L24 13ZM24 7L24 10L23 10L23 7L24 7ZM24 1L24 4L23 4L23 1L24 1Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 46L47 46L47 43L48 43ZM48 37L48 40L47 40L47 37L48 37ZM48 31L48 34L47 34L47 31L48 31ZM48 25L48 28L47 28L47 25L48 25ZM48 19L48 22L47 22L47 19L48 19ZM48 13L48 16L47 16L47 13L48 13ZM48 7L48 10L47 10L47 7L48 7ZM48 1L48 4L47 4L47 1L48 1Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-dashed-2',
    name: 'Grid Dashed 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 47L46 47L46 48L43 48L43 47ZM37 47L40 47L40 48L37 48L37 47ZM31 47L34 47L34 48L31 48L31 47ZM25 47L28 47L28 48L25 48L25 47ZM19 47L22 47L22 48L19 48L19 47ZM13 47L16 47L16 48L13 48L13 47ZM7 47L10 47L10 48L7 48L7 47ZM1 47L4 47L4 48L1 48L1 47Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 46L47 46L47 43L48 43ZM48 37L48 40L47 40L47 37L48 37ZM48 31L48 34L47 34L47 31L48 31ZM48 25L48 28L47 28L47 25L48 25ZM48 19L48 22L47 22L47 19L48 19ZM48 13L48 16L47 16L47 13L48 13ZM48 7L48 10L47 10L47 7L48 7ZM48 1L48 4L47 4L47 1L48 1Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-dotted',
    name: 'Columns Dotted',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 47L24 48L23 48L23 47L24 47ZM24 43L24 44L23 44L23 43L24 43ZM24 39L24 40L23 40L23 39L24 39ZM24 35L24 36L23 36L23 35L24 35ZM24 31L24 32L23 32L23 31L24 31ZM24 27L24 28L23 28L23 27L24 27ZM24 23L24 24L23 24L23 23L24 23ZM24 19L24 20L23 20L23 19L24 19ZM24 15L24 16L23 16L23 15L24 15ZM24 11L24 12L23 12L23 11L24 11ZM24 7L24 8L23 8L23 7L24 7ZM24 3L24 4L23 4L23 3L24 3Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 47L48 48L47 48L47 47L48 47ZM48 43L48 44L47 44L47 43L48 43ZM48 39L48 40L47 40L47 39L48 39ZM48 35L48 36L47 36L47 35L48 35ZM48 31L48 32L47 32L47 31L48 31ZM48 27L48 28L47 28L47 27L48 27ZM48 23L48 24L47 24L47 23L48 23ZM48 19L48 20L47 20L47 19L48 19ZM48 15L48 16L47 16L47 15L48 15ZM48 11L48 12L47 12L47 11L48 11ZM48 7L48 8L47 8L47 7L48 7ZM48 3L48 4L47 4L47 3L48 3Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'cols-dotted-2',
    name: 'Columns Dotted 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 47L48 48L47 48L47 47L48 47ZM48 43L48 44L47 44L47 43L48 43ZM48 39L48 40L47 40L47 39L48 39ZM48 35L48 36L47 36L47 35L48 35ZM48 31L48 32L47 32L47 31L48 31ZM48 27L48 28L47 28L47 27L48 27ZM48 23L48 24L47 24L47 23L48 23ZM48 19L48 20L47 20L47 19L48 19ZM48 15L48 16L47 16L47 15L48 15ZM48 11L48 12L47 12L47 11L48 11ZM48 7L48 8L47 8L47 7L48 7ZM48 3L48 4L47 4L47 3L48 3Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-dotted',
    name: 'Rows Dotted',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M47 23L48 23L48 24L47 24L47 23ZM43 23L44 23L44 24L43 24L43 23ZM39 23L40 23L40 24L39 24L39 23ZM35 23L36 23L36 24L35 24L35 23ZM31 23L32 23L32 24L31 24L31 23ZM27 23L28 23L28 24L27 24L27 23ZM23 23L24 23L24 24L23 24L23 23ZM19 23L20 23L20 24L19 24L19 23ZM15 23L16 23L16 24L15 24L15 23ZM11 23L12 23L12 24L11 24L11 23ZM7 23L8 23L8 24L7 24L7 23ZM3 23L4 23L4 24L3 24L3 23Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M47 47L48 47L48 48L47 48L47 47ZM43 47L44 47L44 48L43 48L43 47ZM39 47L40 47L40 48L39 48L39 47ZM35 47L36 47L36 48L35 48L35 47ZM31 47L32 47L32 48L31 48L31 47ZM27 47L28 47L28 48L27 48L27 47ZM23 47L24 47L24 48L23 48L23 47ZM19 47L20 47L20 48L19 48L19 47ZM15 47L16 47L16 48L15 48L15 47ZM11 47L12 47L12 48L11 48L11 47ZM7 47L8 47L8 48L7 48L7 47ZM3 47L4 47L4 48L3 48L3 47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'rows-dotted-2',
    name: 'Rows Dotted 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M47 47L48 47L48 48L47 48L47 47ZM43 47L44 47L44 48L43 48L43 47ZM39 47L40 47L40 48L39 48L39 47ZM35 47L36 47L36 48L35 48L35 47ZM31 47L32 47L32 48L31 48L31 47ZM27 47L28 47L28 48L27 48L27 47ZM23 47L24 47L24 48L23 48L23 47ZM19 47L20 47L20 48L19 48L19 47ZM15 47L16 47L16 48L15 48L15 47ZM11 47L12 47L12 48L11 48L11 47ZM7 47L8 47L8 48L7 48L7 47ZM3 47L4 47L4 48L3 48L3 47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-dotted',
    name: 'Grid Dotted',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 43L24 44L23 44L23 43L24 43ZM24 39L24 40L23 40L23 39L24 39ZM24 35L24 36L23 36L23 35L24 35ZM24 31L24 32L23 32L23 31L24 31ZM24 27L24 28L23 28L23 27L24 27ZM24 23L24 24L23 24L23 23L24 23ZM24 19L24 20L23 20L23 19L24 19ZM24 15L24 16L23 16L23 15L24 15ZM24 11L24 12L23 12L23 11L24 11ZM24 7L24 8L23 8L23 7L24 7ZM24 3L24 4L23 4L23 3L24 3Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 44L47 44L47 43L48 43ZM48 39L48 40L47 40L47 39L48 39ZM48 35L48 36L47 36L47 35L48 35ZM48 31L48 32L47 32L47 31L48 31ZM48 27L48 28L47 28L47 27L48 27ZM48 23L48 24L47 24L47 23L48 23ZM48 19L48 20L47 20L47 19L48 19ZM48 15L48 16L47 16L47 15L48 15ZM48 11L48 12L47 12L47 11L48 11ZM48 7L48 8L47 8L47 7L48 7ZM48 3L48 4L47 4L47 3L48 3Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M43 23L44 23L44 24L43 24L43 23ZM39 23L40 23L40 24L39 24L39 23ZM35 23L36 23L36 24L35 24L35 23ZM31 23L32 23L32 24L31 24L31 23ZM27 23L28 23L28 24L27 24L27 23ZM19 23L20 23L20 24L19 24L19 23ZM15 23L16 23L16 24L15 24L15 23ZM11 23L12 23L12 24L11 24L11 23ZM7 23L8 23L8 24L7 24L7 23ZM3 23L4 23L4 24L3 24L3 23Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M47 47L48 47L48 48L47 48L47 47ZM43 47L44 47L44 48L43 48L43 47ZM39 47L40 47L40 48L39 48L39 47ZM35 47L36 47L36 48L35 48L35 47ZM31 47L32 47L32 48L31 48L31 47ZM27 47L28 47L28 48L27 48L27 47ZM23 47L24 47L24 48L23 48L23 47ZM19 47L20 47L20 48L19 48L19 47ZM15 47L16 47L16 48L15 48L15 47ZM11 47L12 47L12 48L11 48L11 47ZM7 47L8 47L8 48L7 48L7 47ZM3 47L4 47L4 48L3 48L3 47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'grid-dotted-2',
    name: 'Grid Dotted 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43L48 44L47 44L47 43L48 43ZM48 39L48 40L47 40L47 39L48 39ZM48 35L48 36L47 36L47 35L48 35ZM48 31L48 32L47 32L47 31L48 31ZM48 27L48 28L47 28L47 27L48 27ZM48 23L48 24L47 24L47 23L48 23ZM48 19L48 20L47 20L47 19L48 19ZM48 15L48 16L47 16L47 15L48 15ZM48 11L48 12L47 12L47 11L48 11ZM48 7L48 8L47 8L47 7L48 7ZM48 3L48 4L47 4L47 3L48 3Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M47 47L48 47L48 48L47 48L47 47ZM43 47L44 47L44 48L43 48L43 47ZM39 47L40 47L40 48L39 48L39 47ZM35 47L36 47L36 48L35 48L35 47ZM31 47L32 47L32 48L31 48L31 47ZM27 47L28 47L28 48L27 48L27 47ZM23 47L24 47L24 48L23 48L23 47ZM19 47L20 47L20 48L19 48L19 47ZM15 47L16 47L16 48L15 48L15 47ZM11 47L12 47L12 48L11 48L11 47ZM7 47L8 47L8 48L7 48L7 47ZM3 47L4 47L4 48L3 48L3 47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'chessboard',
    name: 'Chessboard',
    opacity: 0.035,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M6 0H0V6H6V12H0V18H6V24H0V30H6V36H0V42H6V48H12V42H18V48H24V42H30V48H36V42H42V48H48V42H42V36H48V30H42V24H48V18H42V12H48V6H42V0H36V6H30V0H24V6H18V0H12V6H6V0ZM12 12V6H18V12H12ZM12 18H6V12H12V18ZM18 18V12H24V18H18ZM18 24V18H12V24H6V30H12V36H6V42H12V36H18V42H24V36H30V42H36V36H42V30H36V24H42V18H36V12H42V6H36V12H30V6H24V12H30V18H24V24H18ZM18 30H12V24H18V30ZM24 30H18V36H24V30ZM30 30H24V24H30V30ZM30 30V36H36V30H30ZM30 24H36V18H30V24Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'chessboard-2',
    name: 'Chessboard 2',
    opacity: 0.035,
    content: () => (
      <g>
        <rect width="12" height="12" fill="currentColor"></rect>
        <rect x="24" y="24" width="12" height="12" fill="currentColor"></rect>
        <rect x="12" y="36" width="12" height="12" fill="currentColor"></rect>
        <rect x="12" y="12" width="12" height="12" fill="currentColor"></rect>
        <rect x="36" y="12" width="12" height="12" fill="currentColor"></rect>
        <rect y="24" width="12" height="12" fill="currentColor"></rect>
        <rect x="24" width="12" height="12" fill="currentColor"></rect>
        <rect x="36" y="36" width="12" height="12" fill="currentColor"></rect>
      </g>
    )
  },
  {
    id: 'chessboard-3',
    name: 'Chessboard 3',
    opacity: 0.035,
    content: () => (
      <g>
        <rect width="24" height="24" fill="currentColor"></rect>
        <rect x="24" y="24" width="24" height="24" fill="currentColor"></rect>
      </g>
    )
  },
  {
    id: 'stripes',
    name: 'Stripes',
    opacity: 0.1,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M-0.646409 24.3536L24.3536 -0.646439L23.6465 -1.35355L-1.35352 23.6465L-0.646409 24.3536ZM-0.646409 36.3536L36.3536 -0.646439L35.6465 -1.35355L-1.35352 35.6464L-0.646409 36.3536ZM48.3536 -0.646439L-0.646409 48.3536L-1.35352 47.6465L47.6465 -1.35355L48.3536 -0.646439ZM10.3536 49.3536L49.3536 10.3536L48.6465 9.64645L9.64648 48.6464L10.3536 49.3536ZM49.3536 22.3535L22.3536 49.3535L21.6465 48.6464L48.6465 21.6464L49.3536 22.3535ZM34.3536 49.3536L49.3536 34.3536L48.6465 33.6465L33.6465 48.6464L34.3536 49.3536ZM49.3536 46.3536L46.3536 49.3536L45.6465 48.6465L48.6465 45.6465L49.3536 46.3536ZM-0.646409 12.3536L12.3536 -0.646439L11.6465 -1.35355L-1.35352 11.6465L-0.646409 12.3536ZM18.3536 -0.646439L-0.646409 18.3536L-1.35352 17.6465L17.6465 -1.35355L18.3536 -0.646439ZM-0.646409 6.35356L6.35359 -0.646439L5.64648 -1.35355L-1.35352 5.64645L-0.646409 6.35356ZM30.3536 -0.646439L-0.646409 30.3536L-1.35352 29.6465L29.6465 -1.35355L30.3536 -0.646439ZM-0.646409 42.3536L42.3536 -0.646439L41.6465 -1.35355L-1.35352 41.6465L-0.646409 42.3536ZM49.3536 4.35356L4.35359 49.3536L3.64648 48.6465L48.6465 3.64645L49.3536 4.35356ZM16.3536 49.3536L49.3536 16.3536L48.6465 15.6465L15.6465 48.6465L16.3536 49.3536ZM49.3536 28.3536L28.3536 49.3536L27.6465 48.6465L48.6465 27.6465L49.3536 28.3536ZM40.3536 49.3536L49.3536 40.3536L48.6465 39.6465L39.6465 48.6465L40.3536 49.3536Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'stripes-2',
    name: 'Stripes 2',
    opacity: 0.1,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M-0.64647 24.3536L24.3535 -0.646439L23.6464 -1.35355L-1.35358 23.6465L-0.64647 24.3536ZM-0.64647 36.3536L36.3535 -0.646439L35.6464 -1.35355L-1.35358 35.6464L-0.64647 36.3536ZM48.3535 -0.646439L-0.64647 48.3536L-1.35358 47.6465L47.6464 -1.35355L48.3535 -0.646439ZM10.3535 49.3536L49.3535 10.3536L48.6464 9.64645L9.64642 48.6464L10.3535 49.3536ZM49.3535 22.3535L22.3535 49.3535L21.6464 48.6464L48.6464 21.6464L49.3535 22.3535ZM34.3535 49.3536L49.3535 34.3536L48.6464 33.6465L33.6464 48.6464L34.3535 49.3536ZM49.3535 46.3536L46.3535 49.3536L45.6464 48.6465L48.6464 45.6465L49.3535 46.3536ZM-0.64647 12.3536L12.3535 -0.646439L11.6464 -1.35355L-1.35358 11.6465L-0.64647 12.3536Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'stripes-3',
    name: 'Stripes 3',
    opacity: 0.1,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M-0.64647 24.3536L24.3535 -0.646439L23.6464 -1.35355L-1.35358 23.6465L-0.64647 24.3536ZM-0.64647 48.3536L48.3535 -0.646439L47.6464 -1.35355L-1.35358 47.6465L-0.64647 48.3536ZM49.3535 22.3535L22.3535 49.3535L21.6464 48.6464L48.6464 21.6464L49.3535 22.3535ZM46.3535 49.3536L49.3535 46.3536L48.6464 45.6465L45.6464 48.6465L46.3535 49.3536Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'stripes-4',
    name: 'Stripes 4',
    opacity: 0.1,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M-0.64647 48.3536L48.3535 -0.646439L47.6464 -1.35355L-1.35358 47.6465L-0.64647 48.3536ZM46.3535 49.3536L49.3535 46.3536L48.6464 45.6465L45.6464 48.6465L46.3535 49.3536Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'plus',
    name: 'Plus',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 19H23V23H19V24H23V28H24V24H28V23H24V19Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M0 19H-1V23H-5V24H-1V28H0V24H4V23H0V19Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 43H23V47H19V48H23V52H24V48H28V47H24V43Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M0 43H-1V47H-5V48H-1V52H0V48H4V47H0V43Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 -5H23V-1H19V0H23V4H24V0H28V-1H24V-5Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 19H47V23H43V24H47V28H48V24H52V23H48V19Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 43H47V47H43V48H47V52H48V48H52V47H48V43Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M48 -5H47V-1H43V0H47V4H48V0H52V-1H48V-5Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'plus-2',
    name: 'Plus 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M12 7H11V11H7V12H11V16H12V12H16V11H12V7Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M12 31H11V35H7V36H11V40H12V36H16V35H12V31Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M36 7H35V11H31V12H35V16H36V12H40V11H36V7Z" fill="currentColor"></path>
        <path fillRule="evenodd" clipRule="evenodd" d="M36 31H35V35H31V36H35V40H36V36H40V35H36V31Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'plus-3',
    name: 'Plus 3',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 19H23V23H19V24H23V28H24V24H28V23H24V19Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'dots',
    name: 'Dots',
    opacity: 0.1,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M45 1H46V2L45 2V1ZM41 1H42V2L41 2V1ZM37 1H38V2H37L37 1ZM33 1H34V2H33V1ZM29 1H30V2H29V1ZM25 1H26V2L25 2L25 1ZM21 1H22V2H21V1ZM17 1H18V2L17 2L17 1ZM13 1H14V2H13V1ZM9 1H10V2L9 2V1ZM5 1H6V2H5V1ZM1 1H2L2 2L1 2V1ZM48 3H47V4H48V3ZM44 3H43V4H44V3ZM40 3H39V4L40 4V3ZM36 3H35L35 4H36V3ZM32 3H31V4H32V3ZM28 3H27V4H28V3ZM24 3L23 3L23 4L24 4V3ZM20 3H19V4H20V3ZM16 3H15L15 4H16V3ZM12 3H11V4H12V3ZM8 3H7V4H8V3ZM4 3H3V4H4V3ZM48 7H47V8H48V7ZM44 7H43V8H44V7ZM40 7H39V8H40V7ZM36 7H35L35 8H36V7ZM32 7H31V8H32V7ZM28 7H27V8H28V7ZM24 7H23L23 8H24V7ZM20 7H19V8H20V7ZM16 7H15L15 8L16 8V7ZM12 7H11V8H12V7ZM8 7H7V8L8 8V7ZM4 7H3V8H4V7ZM47 11H48V12H47V11ZM43 11H44V12H43V11ZM39 11H40V12H39V11ZM35 11H36V12H35L35 11ZM31 11H32V12H31V11ZM27 11H28V12H27V11ZM23 11H24V12H23L23 11ZM19 11H20V12H19V11ZM15 11H16V12H15L15 11ZM11 11H12V12H11V11ZM7 11H8V12H7V11ZM3 11H4V12H3V11ZM48 15H47V16H48V15ZM44 15H43V16H44V15ZM40 15H39V16H40V15ZM36 15H35L35 16H36V15ZM32 15H31V16H32V15ZM28 15H27V16H28V15ZM24 15H23L23 16H24V15ZM20 15H19V16H20V15ZM16 15H15L15 16H16V15ZM12 15H11V16H12V15ZM8 15H7V16H8V15ZM4 15H3V16H4V15ZM47 19H48V20H47V19ZM43 19H44V20H43V19ZM39 19H40V20H39V19ZM35 19H36V20H35L35 19ZM31 19H32V20H31V19ZM27 19H28V20H27V19ZM23 19H24V20H23L23 19ZM19 19H20V20H19V19ZM15 19H16V20H15L15 19ZM11 19H12V20H11V19ZM7 19H8V20H7V19ZM3 19H4V20H3V19ZM48 23H47V24H48V23ZM44 23H43V24H44V23ZM40 23H39V24H40V23ZM36 23H35L35 24H36V23ZM32 23H31V24H32V23ZM28 23H27V24H28V23ZM24 23H23L23 24H24V23ZM20 23H19V24H20V23ZM16 23H15L15 24H16V23ZM12 23H11V24H12V23ZM8 23H7V24H8V23ZM4 23H3V24H4V23ZM47 27H48V28H47V27ZM43 27H44V28H43V27ZM39 27H40V28H39V27ZM35 27H36V28H35L35 27ZM31 27H32V28H31V27ZM27 27H28V28H27V27ZM23 27H24V28H23L23 27ZM19 27H20V28H19V27ZM15 27H16V28H15L15 27ZM11 27H12V28H11V27ZM7 27H8V28H7V27ZM3 27H4V28H3V27ZM48 31H47V32H48V31ZM44 31H43V32H44V31ZM40 31H39V32H40V31ZM36 31H35L35 32H36V31ZM32 31H31V32H32V31ZM28 31H27V32H28V31ZM24 31H23L23 32H24V31ZM20 31H19V32H20V31ZM16 31H15L15 32H16V31ZM12 31H11V32H12V31ZM8 31H7V32H8V31ZM4 31H3V32H4V31ZM47 35H48V36H47V35ZM43 35H44V36H43V35ZM39 35H40V36H39V35ZM35 35H36V36H35L35 35ZM31 35H32V36H31V35ZM27 35H28V36H27V35ZM23 35H24V36H23L23 35ZM19 35H20V36H19V35ZM15 35H16V36H15L15 35ZM11 35H12V36H11V35ZM7 35H8V36H7V35ZM3 35H4V36H3V35ZM48 39H47V40H48V39ZM44 39H43V40H44V39ZM40 39H39V40H40V39ZM36 39H35L35 40H36V39ZM32 39H31V40H32V39ZM28 39H27V40H28V39ZM24 39H23L23 40H24V39ZM20 39H19V40H20V39ZM16 39H15L15 40H16V39ZM12 39H11V40H12V39ZM8 39H7V40H8V39ZM4 39H3V40H4V39ZM47 43H48V44H47V43ZM43 43H44V44H43V43ZM39 43H40V44H39V43ZM35 43H36V44H35L35 43ZM31 43H32V44H31V43ZM27 43H28V44H27V43ZM23 43H24V44H23L23 43ZM19 43H20V44H19V43ZM15 43H16V44H15L15 43ZM11 43H12V44H11V43ZM7 43H8V44H7V43ZM3 43H4V44H3V43ZM48 47H47V48H48V47ZM44 47H43V48H44V47ZM40 47H39V48H40V47ZM36 47H35L35 48H36V47ZM32 47H31V48H32V47ZM28 47H27V48H28V47ZM24 47H23L23 48H24V47ZM20 47H19V48H20V47ZM16 47H15L15 48H16V47ZM12 47H11V48H12V47ZM8 47H7V48H8V47ZM4 47H3V48H4V47ZM46 5H45V6H46V5ZM42 5H41V6H42V5ZM38 5H37L37 6H38V5ZM34 5H33V6H34V5ZM30 5H29V6H30V5ZM26 5H25L25 6H26V5ZM22 5L21 5V6H22V5ZM18 5H17L17 6H18V5ZM14 5H13V6H14V5ZM10 5H9V6H10V5ZM6 5H5V6L6 6V5ZM2 5H1V6H2L2 5ZM45 9H46V10H45V9ZM41 9H42V10H41V9ZM37 9H38V10H37L37 9ZM33 9H34V10H33V9ZM29 9H30V10H29V9ZM25 9H26V10H25L25 9ZM21 9H22V10H21V9ZM17 9H18V10H17L17 9ZM13 9H14V10H13V9ZM9 9H10V10H9V9ZM5 9H6V10H5V9ZM1 9H2L2 10H1V9ZM46 13H45V14H46V13ZM42 13H41V14H42V13ZM38 13H37L37 14H38V13ZM34 13H33V14H34V13ZM30 13H29V14H30V13ZM26 13H25L25 14H26V13ZM22 13H21V14H22V13ZM18 13H17L17 14H18V13ZM14 13H13V14H14V13ZM10 13H9V14H10V13ZM6 13H5V14H6V13ZM2 13H1V14H2L2 13ZM45 17H46V18H45V17ZM41 17H42V18H41V17ZM37 17H38V18H37L37 17ZM33 17H34V18H33V17ZM29 17H30V18H29V17ZM25 17H26V18H25L25 17ZM21 17H22V18H21V17ZM17 17H18V18H17L17 17ZM13 17H14V18H13V17ZM9 17H10V18H9V17ZM5 17H6V18H5V17ZM1 17H2L2 18H1V17ZM46 21H45V22H46V21ZM42 21H41V22H42V21ZM38 21H37L37 22H38V21ZM34 21H33V22H34V21ZM30 21H29V22H30V21ZM26 21H25L25 22H26V21ZM22 21H21V22H22V21ZM18 21H17L17 22H18V21ZM14 21H13V22H14V21ZM10 21H9V22H10V21ZM6 21H5V22H6V21ZM2 21H1V22H2L2 21ZM45 25H46V26H45V25ZM41 25H42V26H41V25ZM37 25H38V26H37L37 25ZM33 25H34V26H33V25ZM29 25H30V26H29V25ZM25 25H26V26H25L25 25ZM21 25H22V26H21V25ZM17 25H18V26H17L17 25ZM13 25H14V26H13V25ZM9 25H10V26H9V25ZM5 25H6V26H5V25ZM1 25H2L2 26H1V25ZM46 29H45V30H46V29ZM42 29H41V30H42V29ZM38 29H37L37 30H38V29ZM34 29H33V30H34V29ZM30 29H29V30H30V29ZM26 29H25L25 30H26V29ZM22 29H21V30H22V29ZM18 29H17L17 30H18V29ZM14 29H13V30H14V29ZM10 29H9V30H10V29ZM6 29H5V30H6V29ZM2 29H1V30H2L2 29ZM45 33H46V34H45V33ZM41 33H42V34H41V33ZM37 33H38V34H37L37 33ZM33 33H34V34H33V33ZM29 33H30V34H29V33ZM25 33H26V34H25L25 33ZM21 33H22V34H21V33ZM17 33H18V34H17L17 33ZM13 33H14V34H13V33ZM9 33H10V34H9V33ZM5 33H6V34H5V33ZM1 33H2L2 34H1V33ZM46 37H45V38H46V37ZM42 37H41V38H42V37ZM38 37H37L37 38H38V37ZM34 37H33V38H34V37ZM30 37H29V38H30V37ZM26 37H25L25 38H26V37ZM22 37H21V38H22V37ZM18 37H17L17 38H18V37ZM14 37H13V38H14V37ZM10 37H9V38H10V37ZM6 37H5V38H6V37ZM2 37H1V38H2L2 37ZM45 41H46V42H45V41ZM41 41H42V42H41V41ZM37 41H38V42H37L37 41ZM33 41H34V42H33V41ZM29 41H30V42H29V41ZM25 41H26V42H25L25 41ZM21 41H22V42H21V41ZM17 41H18V42H17L17 41ZM13 41H14V42H13V41ZM9 41H10V42H9V41ZM5 41H6V42H5V41ZM1 41H2L2 42H1V41ZM46 45H45V46H46V45ZM42 45H41V46H42V45ZM38 45H37L37 46H38V45ZM34 45H33V46H34V45ZM30 45H29V46H30V45ZM26 45H25L25 46H26V45ZM22 45H21V46H22V45ZM18 45H17L17 46H18V45ZM14 45H13V46H14V45ZM10 45H9V46H10V45ZM6 45H5V46H6V45ZM2 45H1V46H2L2 45Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'dots-2',
    name: 'Dots 2',
    opacity: 0.25,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M12 11H11V12H12V11ZM12 23H11V24H12V23ZM11 35H12V36H11V35ZM12 47H11V48H12V47ZM23 11H24V12H23V11ZM24 23H23V24H24V23ZM23 35H24V36H23V35ZM24 47H23V48H24V47ZM35 11H36V12H35V11ZM36 23H35V24H36V23ZM35 35H36V36H35V35ZM36 47H35V48H36V47ZM47 11H48V12H47V11ZM48 23H47V24H48V23ZM47 35H48V36H47V35ZM48 47H47V48H48V47Z" fill="currentColor"></path>
      </g>
    )
  },
  {
    id: 'dots-3',
    name: 'Dots 3',
    opacity: 0.45,
    content: () => (
      <g>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 23H23V24H24V23ZM24 47H23V48H24V47ZM47 23H48V24H47V23ZM48 47H47V48H48V47Z" fill="currentColor"></path>
      </g>
    )
  },

//     {
//     id: 'cross',
//     name: 'Cross',
//     content: () => (
//   <g xmlns="http://www.w3.org/2000/svg" opacity="0.25">
// <path fill-rule="evenodd" clip-rule="evenodd" d="M27.0355 20.6716L26.3284 19.9645L23.5 22.7929L20.6716 19.9645L19.9645 20.6716L22.7929 23.5L19.9645 26.3284L20.6716 27.0355L23.5 24.2071L26.3284 27.0355L27.0355 26.3284L24.2071 23.5L27.0355 20.6716Z" fill="currentColor"/>
// </g>
//     )
//   },





];

export interface PatternPreset {
  id: string;
  name: string;
  hint: string;
  /** Tile ids from SVG_TILES */
  tiles: string[];
  /** On the Pattern Maker's scale steps (0.5–2.5 by 0.25) */
  scale: number;
  /** One of the Pattern Maker's rotations (0, 45, 90) */
  rotation: number;
}

// Named recipes for the Pattern Maker. Lines drawn by two tiles stack darker,
// which is how Graph Paper gets its heavier major lines
export const PATTERN_PRESETS: PatternPreset[] = [
  { id: 'graph-paper', name: 'Graph Paper', hint: 'Major and minor grid', tiles: ['grid', 'grid-3'], scale: 1, rotation: 0 },
  { id: 'ledger', name: 'Ledger', hint: 'Ruled rows', tiles: ['rows', 'cols-3'], scale: 1, rotation: 0 },
  { id: 'dot-journal', name: 'Dot Journal', hint: 'Dots and crosses', tiles: ['dots-2', 'plus-3'], scale: 1, rotation: 0 },
  { id: 'blueprint', name: 'Blueprint', hint: 'Dashed grid', tiles: ['grid-dashed', 'plus'], scale: 1, rotation: 0 },
  { id: 'lattice', name: 'Lattice', hint: 'Diamond trellis', tiles: ['grid-2'], scale: 1, rotation: 45 },
  { id: 'harlequin', name: 'Harlequin', hint: 'Two-tone diamonds', tiles: ['chessboard-3', 'grid-2'], scale: 1, rotation: 45 },
  { id: 'checker', name: 'Checker', hint: 'Outlined squares', tiles: ['chessboard-2', 'grid'], scale: 1, rotation: 0 },
  { id: 'circuit', name: 'Circuit', hint: 'Traces and nodes', tiles: ['grid-dotted', 'dots-3', 'plus-3'], scale: 1, rotation: 0 },
];

export interface TileSection {
  title: string;
  /** Tile ids in picker order */
  tiles: string[];
}

// Sections of the Pattern Maker's tile picker. Every tile should be in exactly one
export const TILE_SECTIONS: TileSection[] = [
  {
    title: 'Solid',
    tiles: [
      'cols', 'cols-2', 'cols-3',
      'rows', 'rows-2', 'rows-3',
      'grid', 'grid-2', 'grid-3',
    ],
  },
  {
    title: 'Dashed',
    tiles: [
      'cols-dashed', 'cols-dashed-2',
      'rows-dashed', 'rows-dashed-2',
      'grid-dashed', 'grid-dashed-2',
    ],
  },
  {
    title: 'Dotted',
    tiles: [
      'cols-dotted', 'cols-dotted-2',
      'rows-dotted', 'rows-dotted-2',
      'grid-dotted', 'grid-dotted-2',
    ],
  },
  {
    title: 'Shapes',
    tiles: [
      'stripes', 'stripes-2', 'stripes-3', 'stripes-4',
      'dots', 'dots-2', 'dots-3',
      'plus', 'plus-2', 'plus-3',
      'chessboard', 'chessboard-2', 'chessboard-3',
    ],
  },
];

// While developing: catch presets or sections that point at renamed or removed tiles,
// and tiles that aren't in any section
if (process.env.NODE_ENV !== 'production') {
  const known = (id: string) => SVG_TILES.some((tile) => tile.id === id);
  PATTERN_PRESETS.forEach((preset) =>
    preset.tiles
      .filter((id) => !known(id))
      .forEach((id) => console.warn(`Pattern preset "${preset.id}" uses unknown tile "${id}"`)),
  );
  const placed = TILE_SECTIONS.flatMap((section) => section.tiles);
  placed
    .filter((id) => !known(id))
    .forEach((id) => console.warn(`Tile section uses unknown tile "${id}"`));
  SVG_TILES.filter((tile) => !placed.includes(tile.id)).forEach((tile) =>
    console.warn(`Tile "${tile.id}" is in no tile section`),
  );
}







