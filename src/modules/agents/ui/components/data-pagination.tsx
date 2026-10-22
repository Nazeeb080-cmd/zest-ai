import { Button } from "@/components/ui/button";

interface Props {
    page:number;
    totalPages:number;
    onPageChange:(page:number)=>void
}

export const DataPagination=({page,totalPages,onPageChange}:Props)=>{
    const pageCount = Math.max(1, totalPages);
    return (
        <div className="flex items-center justify-between rounded-xl border bg-card px-4">
        <div className="flex-1 text-sm text-muted-foreground">
            Page {page} of {pageCount}
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
      <Button disabled={page===1} variant={"outline"} size="sm" onClick={()=>onPageChange(Math.max(1,page-1))} >
        Previous
      </Button>
      <Button disabled={page>=pageCount} variant={"outline"} size="sm" onClick={()=>{onPageChange(Math.min(pageCount,page+1))}} >
        Next
      </Button>
        </div>
        </div>
        
    )
}
