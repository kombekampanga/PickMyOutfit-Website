import React from 'react';
import { Frame, List, Modal, TitleBar, Button, RadioButton, Fieldset } from '@react95/core';
import { Star } from "@react95/icons";
import './wardrobe.css'; 
import { useEffect, useRef, useState } from 'react';
import axios from "axios";
import FilterDropdown from './FilterDropdown'
import EditClothesModal from './EditClothesModal';
import Appearance from './Appearance';
import ClothingFrame from './ClothingFrame';
import StarStickers from './StarStickers';
import { addSticker, removeAllStickers, starOptions, usePlacedStickers } from './stickerStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface WardrobeProps {
  onClose: () => void;
}

export default function WardropeApp(props: WardrobeProps) {
    const [isEditClothesModalOpen, setIsEditClothesModalOpen] = useState<boolean>(false);
   
    const [isAppearanceOpen, setIsAppearanceOpen] = useState<boolean>(false);

    const closeEditClothesModal = () => {
      setIsEditClothesModalOpen(false);
    }

    const handleOpenEditClothesModal = () => {
      setIsEditClothesModalOpen(true);
    }

    // Track the browser window size so the layout updates when it is resized (not only on first render)
    const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });
    useEffect(() => {
      const handleResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    const windowSmall = viewport.height <= 680;
    const isMobile = viewport.width <= 768;

    const screenW = viewport.width * 0.06;
    const screenH = -25;

    const handleCloseWardrobe = () => {
      props.onClose();
    };

    // load wardrobe
    const [completeWardrobe, setCompleteWardrobe] = useState<string[]>([]);
    const [currentWardrobeSelection, setCurrentWardrobeSelection] = useState<string[]>(completeWardrobe);
    const [currentTops, setCurrentTops] = useState<string[]>([]);
    const [currentBottoms, setCurrentBottoms] = useState<string[]>([]);
    const [currentShoes, setCurrentShoes] = useState<string[]>([]);
    const [currentOuterwear, setCurrentOuterwear] = useState<string[]>([]);
    const [currentBags, setCurrentBags] = useState<string[]>([]);
    const [currentDresses, setCurrentDresses] = useState<string[]>([]);
    const [currentTopIndex, setCurrentTopIndex] = useState<number>(0);
    const [currentBottomIndex, setCurrentBottomIndex] = useState<number>(0);
    const [currentShoeIndex, setCurrentShoeIndex] = useState<number>(0);
    const [currentOuterwearIndex, setCurrentOuterwearIndex] = useState<number>(0);
    const [currentBagIndex, setCurrentBagIndex] = useState<number>(0);
    const [currentDressIndex, setCurrentDressIndex] = useState<number>(0);
    // Separates = top + bottom, Dress = one tall frame in their place. The top and bottom you had are kept while you are in Dress mode.
    const [outfitMode, setOutfitMode] = useState<'separates' | 'dress'>('separates');
    const [disableTopNextButton, setDisableTopNextButton] = useState<boolean>(true);
    const [disableTopPrevButton, setDisableTopPrevButton] = useState<boolean>(true);
    const [disableBottomNextButton, setDisableBottomNextButton] = useState<boolean>(true);
    const [disableBottomPrevButton, setDisableBottomPrevButton] = useState<boolean>(true);
    const [disableShoeNextButton, setDisableShoeNextButton] = useState<boolean>(true);
    const [disableShoePrevButton, setDisableShoePrevButton] = useState<boolean>(true);
    const [disableOuterwearNextButton, setDisableOuterwearNextButton] = useState<boolean>(true);
    const [disableOuterwearPrevButton, setDisableOuterwearPrevButton] = useState<boolean>(true);
    const [disableBagNextButton, setDisableBagNextButton] = useState<boolean>(true);
    const [disableBagPrevButton, setDisableBagPrevButton] = useState<boolean>(true);
    const [disableDressNextButton, setDisableDressNextButton] = useState<boolean>(true);
    const [disableDressPrevButton, setDisableDressPrevButton] = useState<boolean>(true);
    const [weatherDropdownOpen, setWeatherDropdownOpen] = useState(false);
    const [selectedWeatherFilters, setSelectedWeatherFilters] = useState<string[]>(["Show All"]);
    const [occasionDropdownOpen, setOccasionDropdownOpen] = useState(false);
    const [stickersOpen, setStickersOpen] = useState(false);
    const placedStickers = usePlacedStickers();
    const [selectedOccasionFilters, setSelectedOccasionFilters] = useState<string[]>(["Show All"]);
    const [isTopLocked, setIsTopLocked] = useState<boolean>(false);
    const [isBottomLocked, setIsBottomLocked] = useState<boolean>(false);
    const [isShoeLocked, setIsShoeLocked] = useState<boolean>(false);
    const [isOuterwearLocked, setIsOuterwearLocked] = useState<boolean>(false);
    const [isBagLocked, setIsBagLocked] = useState<boolean>(false);
    const [isDressLocked, setIsDressLocked] = useState<boolean>(false);
    const weatherFilterOptions = ["Show All", "Hot", "Warm", "Cold", "Windy", "Rainy"];
    const occasionFilterOptions = ["Show All", "Work", "Dinner", "Party", "Active", "Everyday", "Family"];

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      const fetchWardrobe = async () => { 
        try {
          const response = await axios.get(`${API_URL}/getExistingWardrobe`)
    
          const allClothes = response.data;
          setCompleteWardrobe(allClothes);
          setCurrentWardrobeSelection(allClothes);
          const allTops = allClothes.filter(item => item.toLowerCase().includes("top"))
          const allBottoms = allClothes.filter(item => item.toLowerCase().includes("bottom"))
          const allShoes = allClothes.filter(item => item.toLowerCase().includes("shoe"))
          const allOuterwear = allClothes.filter(item => item.toLowerCase().includes("outerwear"))
          const allBags = allClothes.filter(item => item.toLowerCase().includes("bag"))
          const allDresses = allClothes.filter(item => item.toLowerCase().includes("dress"))
          setCurrentBottoms(allBottoms);
          setCurrentTops(allTops);
          setCurrentShoes(allShoes);
          setCurrentOuterwear(allOuterwear);
          setCurrentBags(allBags);
          setCurrentDresses(allDresses);
          setCurrentBagIndex(0);
          setCurrentDressIndex(0);
          setCurrentTopIndex(0)
          setCurrentBottomIndex(0);
          setCurrentShoeIndex(0);
          setCurrentOuterwearIndex(0);
  
          if (allTops.length > 1){
            setDisableTopNextButton(false);
          };
          if (allBottoms.length > 1){
            setDisableBottomNextButton(false);
          };
          if (allShoes.length > 1){
            setDisableShoeNextButton(false);
          };
          if (allOuterwear.length > 1){
            setDisableOuterwearNextButton(false);
          };
          if (allBags.length > 1){
            setDisableBagNextButton(false);
          };
          if (allDresses.length > 1){
            setDisableDressNextButton(false);
          };

        }
        catch(error) {
          console.error(error.response);
          alert(error.response.data);
        }
      }

      fetchWardrobe();
    }, []);

    useEffect(() => {
      updateNextandPrevButtons('top', currentTopIndex);
      updateNextandPrevButtons('bottom', currentBottomIndex);
      updateNextandPrevButtons('shoe', currentShoeIndex);
      updateNextandPrevButtons('outerwear', currentOuterwearIndex);
      updateNextandPrevButtons('bag', currentBagIndex);
      updateNextandPrevButtons('dress', currentDressIndex);

    }, [currentTops,
      currentDresses,
      currentDressIndex,
      disableDressPrevButton,
      disableDressNextButton,
      currentBags,
      currentBagIndex,
      disableBagPrevButton,
      disableBagNextButton,
      currentBottoms,
      currentShoes,
      currentOuterwear,
      currentTopIndex,
      currentBottomIndex,
      currentShoeIndex,
      currentOuterwearIndex,
      disableOuterwearPrevButton,
      disableOuterwearNextButton,
      disableTopPrevButton,
      disableTopNextButton,
      disableBottomPrevButton,
      disableBottomNextButton,
      disableShoePrevButton,
      disableShoeNextButton
    ])

    const getNextPhoto = (clothingType: string) => {
      // based on clothing type edit different next states
      switch (clothingType) {
        case "top":
          const updatedTopIndex = currentTopIndex + 1;
          setCurrentTopIndex(updatedTopIndex)
          updateNextandPrevButtons('top', updatedTopIndex);
          break;

        case "bottom":
          const updatedBottomIndex = currentBottomIndex + 1;
          setCurrentBottomIndex(updatedBottomIndex)
          updateNextandPrevButtons('bottom', updatedBottomIndex);
          break;

        case "shoe":
          const updatedShoeIndex = currentShoeIndex + 1;
          setCurrentShoeIndex(updatedShoeIndex)
          updateNextandPrevButtons('shoe', updatedShoeIndex);
          break;

        case "outerwear":
          const updatedOuterwearIndex = currentOuterwearIndex + 1;
          setCurrentOuterwearIndex(updatedOuterwearIndex)
          updateNextandPrevButtons('outerwear', updatedOuterwearIndex);
          break;

        case "bag":
          const updatedBagIndex = currentBagIndex + 1;
          setCurrentBagIndex(updatedBagIndex)
          updateNextandPrevButtons('bag', updatedBagIndex);
          break;

        case "dress":
          const updatedDressIndex = currentDressIndex + 1;
          setCurrentDressIndex(updatedDressIndex)
          updateNextandPrevButtons('dress', updatedDressIndex);
          break;

        default:
          break;
      }
    }

    const getPrevPhoto = (clothingType: string) => {
        switch (clothingType) {
        case "top":
          const updatedTopIndex = currentTopIndex - 1;
          setCurrentTopIndex(updatedTopIndex)
          updateNextandPrevButtons('top', updatedTopIndex);
          break;

        case "bottom":
          const updatedBottomIndex = currentBottomIndex - 1;
          setCurrentBottomIndex(updatedBottomIndex)
          updateNextandPrevButtons('bottom', updatedBottomIndex);
          break;

        case "shoe":
          const updatedShoeIndex = currentShoeIndex - 1;
          setCurrentShoeIndex(updatedShoeIndex)
          updateNextandPrevButtons('shoe', updatedShoeIndex);
          break;

        case "outerwear":
          const updatedOuterwearIndex = currentOuterwearIndex - 1;
          setCurrentOuterwearIndex(updatedOuterwearIndex)
          updateNextandPrevButtons('outerwear', updatedOuterwearIndex);
          break;

        case "bag":
          const updatedBagIndex = currentBagIndex - 1;
          setCurrentBagIndex(updatedBagIndex)
          updateNextandPrevButtons('bag', updatedBagIndex);
          break;

        case "dress":
          const updatedDressIndex = currentDressIndex - 1;
          setCurrentDressIndex(updatedDressIndex)
          updateNextandPrevButtons('dress', updatedDressIndex);
          break;

        default:
          break;
      }
    }

    const updateNextandPrevButtons = (clothingType: string, currentIndex: number) => {
      switch (clothingType) {
        case "top":
          // the list can be empty (e.g. when filtered), so disable both buttons when there is nothing to scroll through
          if (currentTops.length <= 1){
            setDisableTopNextButton(true);
            setDisableTopPrevButton(true);
            break;
          }

          // if this is now the last image, disable the next button
          if (currentIndex == (currentTops.length - 1)){
            setDisableTopNextButton(true);
          }

          // if this is no longer the first image, enable the previous button
          if (currentIndex > 0){
            setDisableTopPrevButton(false);
          }

          // if this is now the first image, disable the prev button
          if (currentIndex == 0){
            setDisableTopPrevButton(true);
          }

          // if this is no longer the last image, enable the next button
          if (currentIndex < (currentTops.length - 1)){
            setDisableTopNextButton(false);
          }
          break;

        case "bottom":
          // the list can be empty (e.g. when filtered), so disable both buttons when there is nothing to scroll through
          if (currentBottoms.length <= 1){
            setDisableBottomNextButton(true);
            setDisableBottomPrevButton(true);
            break;
          }

          // if this is now the last image, disable the next button
          if (currentIndex == (currentBottoms.length - 1)){
            setDisableBottomNextButton(true);
          }

          // if this is no longer the first image, enable the previous button
          if (currentIndex > 0){
            setDisableBottomPrevButton(false);
          }

          // if this is now the first image, disable the prev button
          if (currentIndex == 0){
            setDisableBottomPrevButton(true);
          }

          // if this is no longer the last image, enable the next button
          if (currentIndex < (currentBottoms.length - 1)){
            setDisableBottomNextButton(false);
          }
          break;

        case "shoe":
          // the list can be empty (e.g. when filtered), so disable both buttons when there is nothing to scroll through
          if (currentShoes.length <= 1){
            setDisableShoeNextButton(true);
            setDisableShoePrevButton(true);
            break;
          }

          // if this is now the last image, disable the next button
          if (currentIndex == (currentShoes.length - 1)){
            setDisableShoeNextButton(true);
          }

          // if this is no longer the first image, enable the previous button
          if (currentIndex > 0){
            setDisableShoePrevButton(false);
          }

          // if this is now the first image, disable the prev button
          if (currentIndex == 0){
            setDisableShoePrevButton(true);
          }

          // if this is no longer the last image, enable the next button
          if (currentIndex < (currentShoes.length - 1)){
            setDisableShoeNextButton(false);
          }
          break;

        case "outerwear":
          // outerwear can be empty (e.g. when filtered), so disable both buttons when there is nothing to scroll through
          if (currentOuterwear.length <= 1){
            setDisableOuterwearNextButton(true);
            setDisableOuterwearPrevButton(true);
            break;
          }

          // if this is now the last image, disable the next button
          if (currentIndex == (currentOuterwear.length - 1)){
            setDisableOuterwearNextButton(true);
          }

          // if this is no longer the first image, enable the previous button
          if (currentIndex > 0){
            setDisableOuterwearPrevButton(false);
          }

          // if this is now the first image, disable the prev button
          if (currentIndex == 0){
            setDisableOuterwearPrevButton(true);
          }

          // if this is no longer the last image, enable the next button
          if (currentIndex < (currentOuterwear.length - 1)){
            setDisableOuterwearNextButton(false);
          }
          break;

        case "bag":
          // bags can be empty (e.g. when filtered), so disable both buttons when there is nothing to scroll through
          if (currentBags.length <= 1){
            setDisableBagNextButton(true);
            setDisableBagPrevButton(true);
            break;
          }

          if (currentIndex == (currentBags.length - 1)){
            setDisableBagNextButton(true);
          }

          if (currentIndex > 0){
            setDisableBagPrevButton(false);
          }

          if (currentIndex == 0){
            setDisableBagPrevButton(true);
          }

          if (currentIndex < (currentBags.length - 1)){
            setDisableBagNextButton(false);
          }
          break;

        case "dress":
          // dresses can be empty (no pictures yet, or filtered out), so disable both buttons when there is nothing to scroll through
          if (currentDresses.length <= 1){
            setDisableDressNextButton(true);
            setDisableDressPrevButton(true);
            break;
          }

          if (currentIndex == (currentDresses.length - 1)){
            setDisableDressNextButton(true);
          }

          if (currentIndex > 0){
            setDisableDressPrevButton(false);
          }

          if (currentIndex == 0){
            setDisableDressPrevButton(true);
          }

          if (currentIndex < (currentDresses.length - 1)){
            setDisableDressNextButton(false);
          }
          break;

        default:
          break;
      }
    }

    const getRandomOutfit = () => {
      // pick the mode first: about 70% separates and 30% dress. Dress is only picked when there are dresses to show.
      // A locked dress keeps Dress mode, and a locked top or bottom keeps Separates mode.
      let pickDress: boolean;
      if (outfitMode === 'dress' && isDressLocked){
        pickDress = true;
      } else if (outfitMode === 'separates' && (isTopLocked || isBottomLocked)){
        pickDress = false;
      } else {
        pickDress = currentDresses.length > 0 && Math.random() < 0.3;
      }
      setOutfitMode(pickDress ? 'dress' : 'separates');

      if (pickDress){
        if (!isDressLocked){
          getRandomDress();
        }
      } else {
        if (!isTopLocked){
          getRandomTop();
        }
        if (!isBottomLocked){
          getRandomBottom();
        }
      }
      if (!isShoeLocked){
        getRandomShoe();
      }
      if (!isOuterwearLocked){
        getRandomOuterwear();
      }
      if (!isBagLocked){
        getRandomBag();
      }
    }

    const getRandomTop = () => {
      const randomTopIndex = Math.floor(Math.random() * currentTops.length);
      setCurrentTopIndex(randomTopIndex);
      updateNextandPrevButtons('top', randomTopIndex);
    }

    const getRandomBottom = () => {
      const randomBottomIndex = Math.floor(Math.random() * currentBottoms.length);
      setCurrentBottomIndex(randomBottomIndex);
      updateNextandPrevButtons('bottom', randomBottomIndex);
    }

    const getRandomShoe = () => {
      const randomShoeIndex = Math.floor(Math.random() * currentShoes.length);
      setCurrentShoeIndex(randomShoeIndex);
      updateNextandPrevButtons('shoe', randomShoeIndex);
    }

    const getRandomOuterwear = () => {
      const randomOuterwearIndex = Math.floor(Math.random() * currentOuterwear.length);
      setCurrentOuterwearIndex(randomOuterwearIndex);
      updateNextandPrevButtons('outerwear', randomOuterwearIndex);
    }

    const getRandomDress = () => {
      const randomDressIndex = Math.floor(Math.random() * currentDresses.length);
      setCurrentDressIndex(randomDressIndex);
      updateNextandPrevButtons('dress', randomDressIndex);
    }

    const getRandomBag = () => {
      const randomBagIndex = Math.floor(Math.random() * currentBags.length);
      setCurrentBagIndex(randomBagIndex);
      updateNextandPrevButtons('bag', randomBagIndex);
    }

    const toggleWeatherDropdown = () => {
      setWeatherDropdownOpen(!weatherDropdownOpen);
    };

    const toggleOccasionDropdown = () => {
      setOccasionDropdownOpen(!occasionDropdownOpen);
    };

    const toggleTopLock = () => {
      setIsTopLocked(!isTopLocked);
  }

    const toggleBottomLock = () => {
      setIsBottomLocked(!isBottomLocked);
  }

    const toggleShoeLock = () => {
      setIsShoeLocked(!isShoeLocked);
    }

    const toggleOuterwearLock = () => {
      setIsOuterwearLocked(!isOuterwearLocked);
    }

    const toggleBagLock = () => {
      setIsBagLocked(!isBagLocked);
    }

    const toggleDressLock = () => {
      setIsDressLocked(!isDressLocked);
    }

    const handleWeatherSelectionChange = (newSelection: string[]) => {
      setSelectedWeatherFilters(newSelection);
      filterWardrobe('weather', newSelection);
    };

    const handleOccasionSelectionChange = (newSelection: string[]) => {
        setSelectedOccasionFilters(newSelection);
        filterWardrobe('occasion', newSelection);
    };

    const filterWardrobe = (category: string, newSelection: string[]) => {
      setIsTopLocked(false);
      setIsBottomLocked(false);
      setIsShoeLocked(false);
      setIsOuterwearLocked(false);
      setIsDressLocked(false);

      let combinedFilters = [""];
      switch (category) {
        case 'occasion':
          if (newSelection.includes("Show All") && selectedWeatherFilters.includes("Show All")){
            showEntireWardrobe()
            return;
          } else {
            combinedFilters = [...selectedWeatherFilters, ...newSelection];
          }
          break;
        case 'weather':
          if (newSelection.includes("Show All") && selectedOccasionFilters.includes("Show All")){
            showEntireWardrobe()
            return;
          } else {
            combinedFilters = [...newSelection, ...selectedOccasionFilters];
          }
          break;
      }
      // remove all show alls
      if (combinedFilters.includes("Show All")){
        combinedFilters = combinedFilters.filter(filter => filter != "Show All")
      }
      const filteredWardrobe = completeWardrobe.filter((clothingItem) => {
        return combinedFilters.every(filterSelection => clothingItem.toLowerCase().includes(filterSelection.toLowerCase()));
      });
            
      setCurrentWardrobeSelection(filteredWardrobe);
      setCurrentTops(filteredWardrobe.filter(item => item.toLowerCase().includes("top")));
      setCurrentBottoms(filteredWardrobe.filter(item => item.toLowerCase().includes("bottom")));
      setCurrentShoes(filteredWardrobe.filter(item => item.toLowerCase().includes("shoe")));
      setCurrentOuterwear(filteredWardrobe.filter(item => item.toLowerCase().includes("outerwear")));
      setCurrentDresses(filteredWardrobe.filter(item => item.toLowerCase().includes("dress")));
      // bags don't have filters, so just show all bags when filtering
      setCurrentBottomIndex(0);
      setCurrentTopIndex(0);
      setCurrentShoeIndex(0);
      setCurrentOuterwearIndex(0);
      setCurrentDressIndex(0);
    }

    const showEntireWardrobe = () => {
      console.log("showing entire wardrobe");
      
      setCurrentWardrobeSelection(completeWardrobe);
      setCurrentTops(completeWardrobe.filter(item => item.toLowerCase().includes("top")));
      setCurrentBottoms(completeWardrobe.filter(item => item.toLowerCase().includes("bottom")));
      setCurrentShoes(completeWardrobe.filter(item => item.toLowerCase().includes("shoe")));
      setCurrentOuterwear(completeWardrobe.filter(item => item.toLowerCase().includes("outerwear")));
      setCurrentBags(completeWardrobe.filter(item => item.toLowerCase().includes("bag")));
      setCurrentDresses(completeWardrobe.filter(item => item.toLowerCase().includes("dress")));
      setCurrentBottomIndex(0);
      setCurrentTopIndex(0);
      setCurrentShoeIndex(0);
      setCurrentOuterwearIndex(0);
      setCurrentDressIndex(0);
    }

    function saveClothingFilters(oldFileName: string, newFileName: string): void {
      const completeWardrobeIndex = completeWardrobe.findIndex(fileName => fileName === oldFileName);
      if (completeWardrobeIndex !== -1) {
        const updatedWardrobe = [...completeWardrobe];
        updatedWardrobe[completeWardrobeIndex] = newFileName;
        setCompleteWardrobe(updatedWardrobe);
      }

      const currentWardrobeSelectionIndex = currentWardrobeSelection.findIndex(fileName => fileName === oldFileName);
      if (currentWardrobeSelectionIndex !== -1) {
        const updatedWardrobe = [...completeWardrobe];
        updatedWardrobe[currentWardrobeSelectionIndex] = newFileName;
        setCurrentWardrobeSelection(updatedWardrobe);
      }
    }
    
    // TODO: FIX LATER  
    const handleDropdownSelect = () => {
      if (fileInputRef.current) {
        fileInputRef.current.click(); // Trigger file explorer
      }
    };
  
    // TODO: FIX LATER 
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      console.log(files)
      if (files) {
        const fileNames = Array.from(files).map((file) => file.name);
        console.log(fileNames);

        // Send file names to backend
        try {
          const response = await axios.post(`${API_URL}/upload`, {
            fileNames,
          });
          console.log("Fetched clothes: ", response)
          setCurrentTopIndex(response.data.firstTopPath);
        } catch (error) {
          console.error("Error uploading files:", error);
        }
      }
    };

    return(
        <>
        <Modal
        key={isMobile ? 'mobile' : 'desktop'} // remount when switching so the drag position and drag on/off reset
        width={isMobile ? "100vw" : "800px"}
        height={isMobile ? "auto" : windowSmall ? "470px" : "640px"}
        icon={<Star variant="16x16_4" />}
        title="Kombe's Wardrobe"
        dragOptions={{
          defaultPosition: {
            x: isMobile ? 0 : screenW,
            y: isMobile ? 0 : screenH,
          },
          disabled: isMobile,
          legacyTranslate: false, // fixes the jump on the first drag (see Appearance.tsx for the explanation)
        }}
        titleBarOptions={[
          <TitleBar.Help key="help" onClick={() => alert("Help!")} />,
          <Modal.Minimize />,
          <TitleBar.Close key="close" onClick={handleCloseWardrobe} />,
        ]}
        menu={[
          {
            name: "File",
            list: (
              <List width="200px" className="dropdown-menu">
                {/* <List.Item key="exit-item">
                  Load Wardrobe
                  <input
                    ref={fileInputRef}
                    type="file"
                    style={{ display: "none" }}
                    {...{ webkitdirectory: "true" } as any} // Allows folder selection
                    onChange={handleFileChange} />
                </List.Item> */}
                <List.Item key="exit-item" onClick={handleCloseWardrobe}>
                  Exit
                </List.Item>
              </List>
            ),
          },
          {
            name: "Edit",
            list: (
              <List width="200px" className="dropdown-menu">
                <List.Item key="edit-filters-item" onClick={handleOpenEditClothesModal}>Edit Clothes Filters</List.Item>
              </List>
            ),
          },
          {
            name: "Appearance",
            list: (
              <List width="200px" className="dropdown-menu">
                <List.Item key="appearance-item" onClick={() => setIsAppearanceOpen(true)}>Wallpaper and Theme</List.Item>
              </List>
            ),
          },
        ]}
      >
        <div
          style={windowSmall ? { height: "91.5%" } : { height: "93.8%", display: 'flex', flexDirection: 'row' }}
          className='wardrobe-window'
        >
          {/* Frame for the entire outfit*/}
          <Frame
            w="75%"
            h="100%"
            bgColor="$material"
            boxShadow="$out"
            padding="$4"
          >
            <Frame h="100%" bgColor="white" boxShadow="$in" overflow="auto" className='outfit-frame'>
              <div className={`outfit-grid ${outfitMode === 'dress' ? 'mode-dress' : ''}`}>
              {/* Separates / Dress switch. The arrows only cycle through tops and bottoms, or only through dresses */}
              <div className='mode-toggle'>
                <Fieldset legend="Outfit Type">
                  <div className='mode-toggle-box'>
                  <RadioButton name="outfit-mode" checked={outfitMode === 'separates'} onChange={() => setOutfitMode('separates')}>Separates</RadioButton>
                  <RadioButton name="outfit-mode" checked={outfitMode === 'dress'} onChange={() => setOutfitMode('dress')}>Dress</RadioButton>
                  </div>
                </Fieldset>
              </div>
              <ClothingFrame
                rowClassName="grid-top"
                frameClassName="tops-frame"
                imageSrc={currentTops[currentTopIndex] ? `${API_URL}/wardrobe/${currentTops[currentTopIndex]}` : undefined}
                alt="Top"
                isLocked={isTopLocked}
                onToggleLock={toggleTopLock}
                prevDisabled={disableTopPrevButton}
                nextDisabled={disableTopNextButton}
                onPrev={() => getPrevPhoto("top")}
                onNext={() => getNextPhoto("top")}
              />
              <ClothingFrame
                rowClassName="grid-bottom"
                frameClassName="bottoms-frame"
                imageSrc={currentBottoms[currentBottomIndex] ? `${API_URL}/wardrobe/${currentBottoms[currentBottomIndex]}` : undefined}
                alt="Bottom"
                isLocked={isBottomLocked}
                onToggleLock={toggleBottomLock}
                prevDisabled={disableBottomPrevButton}
                nextDisabled={disableBottomNextButton}
                onPrev={() => getPrevPhoto("bottom")}
                onNext={() => getNextPhoto("bottom")}
              />
              <ClothingFrame
                rowClassName="grid-shoe"
                frameClassName="shoes-frame"
                imageSrc={currentShoes[currentShoeIndex] ? `${API_URL}/wardrobe/${currentShoes[currentShoeIndex]}` : undefined}
                alt="Shoes"
                isLocked={isShoeLocked}
                onToggleLock={toggleShoeLock}
                prevDisabled={disableShoePrevButton}
                nextDisabled={disableShoeNextButton}
                onPrev={() => getPrevPhoto("shoe")}
                onNext={() => getNextPhoto("shoe")}
              />
              {/* One tall frame where the top and bottom were. No dress image means ClothingFrame shows the empty "Dress" slot instead */}
              <ClothingFrame
                rowClassName="grid-dress"
                frameClassName="dress-frame"
                imageSrc={currentDresses[currentDressIndex] ? `${API_URL}/wardrobe/${currentDresses[currentDressIndex]}` : undefined}
                alt="Dress"
                isLocked={isDressLocked}
                onToggleLock={toggleDressLock}
                prevDisabled={disableDressPrevButton}
                nextDisabled={disableDressNextButton}
                onPrev={() => getPrevPhoto("dress")}
                onNext={() => getNextPhoto("dress")}
              />
              {/* Top, bottom, shoes, outerwear, bag and dress all show an empty slot with their name while loading or when there is no image */}
              {/* No outerwear image means ClothingFrame shows the empty "Outerwear" slot instead */}
              <ClothingFrame
                rowClassName="grid-outerwear"
                frameClassName="outerwear-frame"
                imageSrc={currentOuterwear[currentOuterwearIndex] ? `${API_URL}/wardrobe/${currentOuterwear[currentOuterwearIndex]}` : undefined}
                alt="Outerwear"
                isLocked={isOuterwearLocked}
                onToggleLock={toggleOuterwearLock}
                prevDisabled={disableOuterwearPrevButton}
                nextDisabled={disableOuterwearNextButton}
                onPrev={() => getPrevPhoto("outerwear")}
                onNext={() => getNextPhoto("outerwear")}
              />
              {/* No bag image means ClothingFrame shows the empty "Bag" slot instead */}
              <ClothingFrame
                rowClassName="grid-bag"
                frameClassName="bags-frame"
                imageSrc={currentBags[currentBagIndex] ? `${API_URL}/wardrobe/${currentBags[currentBagIndex]}` : undefined}
                alt="Bag"
                isLocked={isBagLocked}
                onToggleLock={toggleBagLock}
                prevDisabled={disableBagPrevButton}
                nextDisabled={disableBagNextButton}
                onPrev={() => getPrevPhoto("bag")}
                onNext={() => getNextPhoto("bag")}
              />
              </div>
            </Frame>

          </Frame>
          {/*Frame for buttons*/}
          <Frame
            className='options-panel'
            w="25%"
            h="100%"
            bgColor="$material"
            boxShadow="$out"
            padding="$4"
          >
            <div className='options-section'>
              <Button className='options-button' id='random-outfit-button' onClick={getRandomOutfit}>Random Outfit</Button>
              <Button className='options-button' id='weather-button' onClick={toggleWeatherDropdown}>Weather</Button>
              {weatherDropdownOpen && (<FilterDropdown
                label="Select Weather Filters"
                onSelectionChange={handleWeatherSelectionChange}
                options={weatherFilterOptions}
                currentSelections={selectedWeatherFilters} />
              )}
              <Button className='options-button' id='occasion-button' onClick={toggleOccasionDropdown}>Occasion</Button>
              {occasionDropdownOpen && (<FilterDropdown
                label="Select Occasion Filters"
                onSelectionChange={handleOccasionSelectionChange}
                options={occasionFilterOptions}
                currentSelections={selectedOccasionFilters} />
              )}
              <Button className='options-button' id='stickers-button' onClick={() => setStickersOpen(!stickersOpen)}>Stickers</Button>
              {stickersOpen && (
                <Fieldset legend="Select Stickers">
                  <div className='stickers-picker'>
                    <div className='stickers-grid'>
                      {starOptions.map(star => (
                        <button key={star.id} className='sticker-choice' title='Add this sticker' onClick={() => addSticker(star.id)}>
                          <img src={star.url} alt='Star' draggable={false} />
                        </button>
                      ))}
                    </div>
                    <Button className='sticker-clear' disabled={placedStickers.length === 0} onClick={removeAllStickers}>Remove all</Button>
                  </div>
                </Fieldset>
              )}
            </div>
          </Frame>

        </div>
        {/* stickers live inside the window so they move and scale with it, and the Edit and Appearance windows open on top of them */}
        <StarStickers />
      </Modal>

      {isAppearanceOpen && <Appearance onClose={() => setIsAppearanceOpen(false)} />}

      {isEditClothesModalOpen && <EditClothesModal 
          onSave={saveClothingFilters}
          onClose={closeEditClothesModal}
          outfitMode={outfitMode}
          dressFileName={`${currentDresses[currentDressIndex]}`}
          outerwearFileName={`${currentOuterwear[currentOuterwearIndex]}`}
          topFileName={`${currentTops[currentTopIndex]}`}
          bottomFileName={`${currentBottoms[currentBottomIndex]}`}
          shoeFileName={`${currentShoes[currentShoeIndex]}`}
          occasionFilterOptions={occasionFilterOptions.filter(option => option.toLowerCase() !== "show all")}
          weatherFilterOptions={weatherFilterOptions.filter(option => option.toLowerCase() !== "show all")}
        />}
      
      </>
    )
}
