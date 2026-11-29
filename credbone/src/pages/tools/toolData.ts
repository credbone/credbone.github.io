import { blobcontent, iconcontent, patternmaker, ColorMixer, /* ColorSpace, */ PathBuilder, AvatarMaker, avatarIcon, colorMixerIcon, iconCreatorIcon, blobIcon, patternIcon, /* colorConverterIcon, */ pathIcon, ColorSpace } from "./toolThumbs";






export const links =
[

{  icon: avatarIcon, title: "Avatar Maker", content: AvatarMaker, description: "Create customizable avatars.", url: "/Tools/AvatarMaker", new:"true" },

{  icon: iconCreatorIcon, title: "Icon Creator", content: iconcontent, description: "Create dotted icons fast.", url: "/Tools/DotIconMaker", new:"" },


{  icon: blobIcon, title: "Blob Generator", content: ColorSpace, description: "Generate unique organic blobs.", url: "/Tools/BlobGenerator", new:"" },

{  icon: patternIcon, title: "Pattern Maker", content: patternmaker, description: "Create seamless patterns.", url: "/Tools/PatternMaker", new:"" },





// Hidden: Color Converter is being reworked (route still works by direct URL)
// {  icon: colorConverterIcon, title: "Color Converter", content: ColorSpace, description: "Convert colors between formats.", url: "/Tools/ColorSpaceConverter", new:"true" },


{  icon: colorMixerIcon, title: "Color Mixer", content: ColorMixer, description: "Mix and tweak colors.", url: "/Tools/ColorMixer", new:"" },


{  icon: pathIcon, title: "Path Builder", content: PathBuilder, description: "Easily create and modify paths.", url: "/Tools/PathBuilder", new:"true" },



];
