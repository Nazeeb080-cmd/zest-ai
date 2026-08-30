import React from 'react'
import { ReactNode, useState} from 'react'
import { ChevronsUpDownIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CommandItem, CommandList, CommandInput, CommandDialog, CommandEmpty,  CommandSeparator , CommandResponsiveDialog } from '@/components/ui/command'

interface Props{
    options : Array<{
        id: string,
        value:string,
        children:ReactNode
    }>
    onSelect:(id:string)=>void
    onSearch:(value:string)=>void
    placeholder?:string
    isSearchable?:boolean
    className?:string
    value:string
    
}


const CommandSelect = ({options,onSelect,onSearch,placeholder="Search",isSearchable=true,className,value}:Props) => {
    const [open, setOpen] = useState(false)
    const selectedOption=options.find((option)=>option.id===value);

  const handleOpenChange=(value:boolean)=>{
    onSearch?.('');
    setOpen(value)
  }

  return (
    <div>
      <Button type="button" 
      onClick={()=>setOpen(true)}
      variant="outline" 
      className='{cn(
      "h-9 justify-between font-normal px-2" , !selectOption && "text-muted-foreground",
      className
      )}'
      > 
        <div>
            {selectedOption?.children??placeholder}
        </div>
        <ChevronsUpDownIcon/>
      </Button>
      <CommandResponsiveDialog
      shouldFilter={!onSearch}
      open={open} onOpenChange={handleOpenChange}>
       <CommandInput placeholder='Search..' onValueChange={onSearch}/>
       <CommandList>
        <CommandEmpty>
            <span className='text-muted-foreground text-sm'>
                No options found.
            </span>
        </CommandEmpty>
        {
            options.map((option)=>(
                <CommandItem key={option.id} onSelect={()=>{
                    onSelect(option.id);
                    setOpen(false)
                }}
                >
                    {option.children}
                </CommandItem>
            ))
        }
       </CommandList>



      </CommandResponsiveDialog>
    </div>
  )
}

export default CommandSelect
